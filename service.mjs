async function flow(body,db,request){
  // Each browser creates its own workspace capability. Keep it out of URLs and the database.
  const key=request.headers.get('X-Flow-Key')||''
  if(!/^[a-f0-9]{64}$/.test(key))return json({error:'Workspace key required'},401)
  const space=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))),x=>x.toString(16).padStart(2,'0')).join('')
  const now=Date.now(),cut=now-86400000
  const sql=(q,...args)=>db.prepare(q).bind(...args)
  const {action,event,question,plan}=body
  await sql('DELETE FROM flow_events WHERE created < ?',cut).run()
  if(action==='list')return json((await sql('SELECT event,created,topic,state,draft FROM flow_events WHERE space=? ORDER BY created DESC LIMIT 50',space).all()).results)
  if(!/^[a-zA-Z0-9_-]{1,60}$/.test(event||'')||typeof event!=='string')return json({error:'Invalid event ID'},422)
  if(action==='receive'){
    if(typeof question!=='string'||!question.trim()||question.length>300||!['Basic','Pro'].includes(plan))return json({error:'Use Basic or Pro and 1–300 characters.'},422)
    const result=supportDecision(question,plan)
    const known=result.status==='answer'
    const draft=known?'Thanks for asking. '+result.reason+' ['+result.refs[0].id+']':'Thanks for reaching out. Could you confirm your plan and the specific policy you need help with?'
    const topic=plan+' / '+(known?result.intent[0].topic:'manual review')
    const row=await sql("INSERT OR IGNORE INTO flow_events(space,event,created,topic,state,draft) SELECT ?,?,?,?,'pending',? WHERE (SELECT COUNT(*) FROM flow_events WHERE space=?) < 50",space,event,now,topic,draft,space).run()
    if(!row.meta.changes){
      const existing=await sql('SELECT state,topic,draft FROM flow_events WHERE space=? AND event=?',space,event).first()
      if(existing&&(existing.draft!==draft||existing.topic!==topic))return json({error:'Event ID already used for a different draft. Check the original before retrying.'},409)
      return existing?json({event,duplicate:true,state:existing.state}):json({error:'50 events per workspace per day.'},429)
    }
    return json({event,topic,draft,state:'pending',reason:result.reason},201)
  }
  if(!['approved','rejected'].includes(action))return json({error:'Invalid action'},422)
  const updated=await sql("UPDATE flow_events SET state=? WHERE space=? AND event=? AND state='pending'",action,space,event).run()
  return updated.meta.changes?json({event,state:action}):json({error:'Already decided or expired. Refresh the inbox.'},409)
}
async function energy(name){
  const urls=providers()
  if(!Object.hasOwn(urls,name))return json({error:'Unknown feed'},404)
  try{
    const r=await fetch(urls[name],{signal:AbortSignal.timeout(10500),cf:{cacheTtl:600,cacheEverything:true}})
    if(!r.ok)return json({error:'Provider returned '+r.status},502)
    const data=await r.json()
    return Response.json(data,{headers:{'Cache-Control':'public,max-age=300'}})
  }catch{return json({error:'Feed unavailable'},503)}
}
// The release builder injects the same engine, training export and policy data used by the browser.
const relay = createEngine(KB, docs, router)
const json = (body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
async function count(db,key){
  await db.prepare('INSERT INTO relay_counts(metric,total) VALUES (?,1) ON CONFLICT(metric) DO UPDATE SET total=total+1').bind(key).run()
}
async function api(request,env,route){
  if(route==='/api/health') {
    const probe=relay.run('How long is the free trial on Pro?','Pro')
    return json({model:'relay-tfidf-logistic',topics:router.classes.length,probe:probe.reason,source:probe.refs[0]?.id})
  }
  if(route==='/api/stats' && request.method==='GET'){
    const rows=await env.DB.prepare('SELECT metric,total FROM relay_counts').all()
    return json(Object.fromEntries(rows.results.map(r=>[r.metric,r.total])))
  }
  if(!['/api/answer','/api/feedback','/api/flow'].includes(route))return json({error:'Not found'},404)
  if(request.method!=='POST')return json({error:'POST required'},405)
  if(request.headers.get('Origin') && request.headers.get('Origin')!==new URL(request.url).origin)return json({error:'Same origin required'},403)
  if(request.headers.get('Content-Type')?.split(';')[0]!=='application/json')return json({error:'Expected JSON'},415)
  const length=Number(request.headers.get('Content-Length')??-1)
  if(length>4096)return json({error:'Body too large'},413)
  let body
  try{
    if(!request.body)throw Error()
    const reader=request.body.getReader(), decoder=new TextDecoder()
    let text='',bytes=0
    while(true){
      const {done,value}=await reader.read()
      if(done)break
      bytes+=value.length
      if(bytes>4096){await reader.cancel();return json({error:'Body too large'},413)}
      text+=decoder.decode(value,{stream:true})
    }
    body=JSON.parse(text+decoder.decode())
    if(!body || typeof body!=='object')throw Error()
  }catch{return json({error:'Invalid JSON'},400)}
  if(route==='/api/flow')return flow(body,env.DB,request)
  if(route==='/api/feedback'){
    if(!['helpful','unclear','wrong'].includes(body.vote))return json({error:'Unknown rating'},422)
    await count(env.DB,body.vote)
    return json({saved:true})
  }
  if(typeof body.question!=='string'||!body.question.trim()||body.question.length>300||
    !['Basic','Pro'].includes(body.plan))return json({error:'Choose Basic or Pro and provide a question of 1–300 characters.'},422)
  const {status,reason,refs,intent}=supportDecision(body.question,body.plan)
  let counted=true
  try{await count(env.DB,status)}catch{counted=false}
  return json({status,reason,refs,topic:intent[0].topic,counted})
}
export default {
  async fetch(request,env){
    const path=new URL(request.url).pathname
    if(path==='/api/radar'||path==='/api/radar/evaluation')return issueRadar(request,env)
    if(path.startsWith('/api/energy/') && request.method==='GET')return energy(path.slice(12))
    if(path.startsWith('/api/')){
      try{return await api(request,env,path)}catch{return json({error:'Service temporarily unavailable'},503)}
    }
    if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
    if(path==='/relay')return Response.redirect(new URL('/relay/',request.url),308)
    const key=path.endsWith('/')?path+'index.html':path.includes('.')?path:path+'.html'
    if(!Object.hasOwn(assets,key))return new Response('Page not found',{status:404})
    const [mime,encoded]=assets[key]
    const headers={'Content-Type':mime,'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Cache-Control':mime.startsWith('image/')?'public,max-age=3600':'no-cache'}
    if(key==='/flowpilot-n8n.json'||/\.(zip|pdf)$/.test(key))headers['Content-Disposition']='attachment; filename="'+key.split('/').pop()+'"'
    return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),{headers})
  }
}
// The deployed APIs distinguish general trial policy from account-specific requests.
// Keep the original engine untouched so its historical experiments remain reproducible.
function supportDecision(question,plan){
  const normalized=question.normalize('NFKC').toLowerCase()
    .replace(/\bevaluate (pro|basic) at no cost\b/g,'try $1 for free')
    .replace(/\b(one|two|1|2) weeks? or (one|two|1|2)( weeks?)?\b/g,'weeks')
    .replace(/\bfree trail\b/g,'free trial')
    .replace(/\b(duraton|durration)\b/g,'duration')
    .replace(/\blenght\b/g,'length')
    .replace(/\b(?:i['’]m |i am )?not asking for an extension,?\s*/g,'')
  if(!/\b(trial|try|evaluation|test drive|test .{0,24}free)\b/.test(normalized))return relay.run(question,plan)
  const hold=reason=>({intent:relay.run(question,plan).intent,status:'review',reason,refs:[]})
  if(new RegExp('\\b'+(plan==='Pro'?'basic':'pro')+'\\b').test(normalized))
    return hold('The selected plan and question disagree.')
  if(/\bstandard\b(?!\s+(?:(?:pro|basic)\s+)?(?:free\s+)?trial\s+(?:duration|period|length)\b)/.test(normalized))
    return hold('Confirm whether Standard is a plan name.')
  const personal=/\b(left|remain\w*|started|began|signed up|since|last week|yesterday|tomorrow|today|currently|run out|expires?|ends?|expire[ds]?|date|until|charged|charge|billed|used|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/
  const edit=/\b(extend|extension|extra|add|move|delay|push|change|pause|restart|renew|cancel|refund|reset|upgrade|switch|increase|transfer|discount|billing|cost|price|more|another|storage|seats?|upload|support|delete|pay|and|or|vs|versus)\b/
  const clean=normalized.replace(/\b(?:normally|usually|typically|generally) lasts?\b/g,' duration')
    .replace(/\bhow long (does|will) (the |a |my )?(pro |basic )?(free )?trial last\b/g,'trial duration')
    .replace(/\bstandard (free )?trial (period|duration|length)\b/g,'trial duration')
    .replace(/\b(?:i['’]m|i am) (?:filling in|preparing|writing) (?:a |an )?(?:comparison |research )?(?:sheet|report|form) and /g,'')
  if(personal.test(clean)||edit.test(clean)||/\b(how much|when|my account|what day|what time|how many times)\b/.test(clean))
    return hold('A general trial duration cannot resolve account, change or mixed requests.')
  // Accept a constrained vocabulary rather than guessing that an unfamiliar tier is Pro.
  const allowed=new Set(('normal possible include includes day a an the do does is it i im m am can you we our me my for of on in get have pro basic free trial try evaluation test drive subscription account plan this current selected usual typical normally typically regular generally standard your what s whats how long many days day weeks week time period duration length number lasts last please tell could would confirm know like want right that to be without paying fortnight two one seven 7 fourteen 14 just wondering membership its window app purchase rn records need enter before').split(' '))
  const tokens=clean.match(/[\p{L}\p{N}+]+/gu)||[]
  if(tokens.some(t=>!allowed.has(t))||tokens.includes(plan==='Pro'?'basic':'pro')||clean.includes('+'))
    return hold('Confirm the plan and the request before using the trial policy.')
  if(!/\b(duration|length|how long|how many days|window|period|fortnight|weeks?|days?)\b/.test(clean))
    return hold('Please clarify which trial policy is needed.')
  return {...relay.run('How long is the free trial on '+plan+'?',plan),question}
}
