'use strict'
function createEngine(KB,docs,model){
 const words=s=>Array.from(new Set(s.toLowerCase().match(/[a-z0-9]+/g)||[]))
 const lookup=new Map(model.words.map((s,i)=>[s,i]))
 function vector(text){
   const ids=words(text).map(w=>lookup.get(w)).filter(Number.isInteger)
   const length=Math.hypot(...ids.map(i=>model.idf[i]))||1
   return new Map(ids.map(i=>[i,model.idf[i]/length]))
 }
 function route(v){
   const logits=model.weights.map((row,k)=>[...v].reduce((s,[i,x])=>s+x*row[i],model.bias[k]))
   const exp=logits.map(n=>Math.exp(n-Math.max(...logits)))
   const total=exp.reduce((a,b)=>a+b)
   return model.classes.map((topic,i)=>({topic,score:exp[i]/total})).sort((a,b)=>b.score-a.score)
 }
 function excerpt(d){return d.plan+' · '+KB[d.topic][0]+' · '+d.value+' '+KB[d.topic][1]}
 function parse(text){
   if(text.length>20000)throw Error('Use up to 20,000 characters.')
   const lines=text.split(/\r?\n/).filter(s=>s.trim())
   if(lines.length>50)throw Error('Use up to 50 additional records.')
   return lines.map((s,i)=>{
     const fields=s.split('|').map(v=>v.trim()),[plan,topic,num,status,title]=fields
     if(fields.length!==5||!['Basic','Pro'].includes(plan)||!Object.hasOwn(KB,topic)||!/^\d{1,5}$/.test(num)||!['active','archived'].includes(status)||!title||title.length>100)
       throw Error('Check record '+(i+1)+'. Expected plan | topic | whole number | status | title.')
     return {id:'U'+(i+1),plan,topic,value:+num,active:status==='active',title}
   })
 }
 function run(question,plan,extra=''){
   if(!['Basic','Pro'].includes(plan)||!question.trim()||question.length>300)throw Error('Choose a plan and enter a question of 1–300 characters.')
   const all=docs.concat(parse(extra)),q=vector(question),intent=route(q)
   const [first,second]=intent
   const ranking=all.map(d=>{
     const text=d.title+' '+excerpt(d)
     const raw=words(text).filter(w=>words(question).includes(w)).length
     const similarity=[...vector(text)].reduce((s,[i,x])=>s+x*(q.get(i)||0),0)
     const excluded=!d.active?'Archived':d.plan!==plan?'Other plan':d.topic!==first.topic?'Other topic':'Eligible'
     return {...d,raw,similarity,excluded,quote:excerpt(d)}
   })
   const baseline=[...ranking].sort((a,b)=>b.raw-a.raw)
   const sorted=ranking.sort((a,b)=>b.similarity-a.similarity)
   const candidates=sorted.filter(d=>d.excluded==='Eligible')
   const base={baseline,sorted,intent,question,plan}
   const hold=(reason,refs=[])=>({...base,status:'review',reason,refs})
   const terms=words(question)
   // Profile data and ticket lifecycle are not in the policy index.
   if(/\b(left|used|remaining|occupied|yesterday|consumed|unused|spent|balance|currently|already|available now|so far|last week|logged in|my account|this month)\b/i.test(question))return hold('That requires live account data. A plan allowance cannot tell you current usage.')
   if(/\b(resolve|resolved|resolution|fix|restart|renew|reset|reopen|times|reapply|repeat)\b/i.test(question))return hold('This asks about a separate process. The numeric policy does not cover it.')
   if(terms.includes(plan==='Basic'?'pro':'basic'))return hold('The question and selected plan disagree. Choose one plan.')
   if(terms.some(t=>['refund','refunds','cost','price','pricing','payment','discount','cancel','cancellation','tax','billing','invoice','encryption','why','where','unlimited','extend','extension','increase','buy','upgrade','extra'].includes(t)))return hold('This question goes beyond the supported numeric policies.')
   if(terms.some(t=>['and','versus','vs','or'].includes(t)))return hold('Ask about one policy at a time.')
   const anchors={trial:'trial evaluation evaluate try',storage:'storage quota space gigabytes',seats:'seats seat teammates team people collaborators users staff invite',history:'versions version revision revisions history',trash:'recycle trash deleted deletion',upload:'upload attachment attachments megabytes',support:'reply response support ticket',sessions:'idle inactivity logout timeout session'}
   const related=Object.keys(anchors).filter(k=>anchors[k].split(' ').some(t=>terms.includes(t)))
   if(related.length!==1||related[0]!==first.topic)return hold('No unambiguous topic evidence. Choose one supported policy.')
   // A topic alone cannot establish that the visitor asked for a numeric policy.
   const request=/\b(how (long|many|much|large|big|fast|far)|when|duration|days|minutes|hours|time|capacity|quota|limit|maximum|size|allowance|ceiling|window|timeout|retention|period|expiry|length|cap|gigabytes|megabytes)\b/i
   if(!request.test(question)||/\b(premium|enterprise|starter|standard|business|gold|student|annual|change|extend|sell|custom)\b/i.test(question))return hold('Ask for a numeric policy on the Basic or Pro plan.')
   if(first.score<.36||first.score-second.score<.17)return hold('No clear policy match. Try asking about one supported topic.')
   if(!candidates.length)return hold('No active record covers this plan and topic.')
   if(new Set(candidates.map(d=>d.value)).size>1)return hold('Active sources disagree. Send both to a human reviewer.',candidates)
   const source=candidates[0]
   return {...base,status:'answer',reason:'The '+plan+' '+KB[first.topic][0]+' is '+source.value+' '+KB[first.topic][1]+'.',refs:[source]}
 }
 return {run,parse}
}
if(typeof module!=='undefined'){
 const {KB,docs}=require('./data.js')
 const engine=createEngine(KB,docs,require('./router.js'))
 module.exports=engine
 if(require.main===module){
  const payload=JSON.parse(require('fs').readFileSync(0,'utf8'))
  try{console.log(JSON.stringify(engine.run(payload.question,payload.plan,payload.extra)))}catch(e){console.log(JSON.stringify({error:e.message}))}
 }
}
