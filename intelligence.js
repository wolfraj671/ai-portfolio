(()=>{
const el=id=>document.getElementById(id),engine=createEngine(KB,docs,router)
let index,origin='Sample',version=0
const note=s=>el('fileStatus').textContent=s
function invalidate(){
 index=null;version++
 el('sources').replaceChildren()
 el('answer').textContent=el('stats').textContent=''
}
el('source').oninput=()=>{invalidate();origin='Edited text';note('Unsaved text')}
el('query').oninput=()=>{const old=index;invalidate();index=old}
el('unknown').onclick=()=>{el('query').value='Where is the office in Tokyo?';el('query').oninput()}
function vector(text){
 const a=engine.run(text,'Pro').intent
 return {words:tokens(text),vec:Object.fromEntries(a.map(t=>[t.topic,t.score-1/a.length]))}
}
function build(){
 if(index)return index
 const s=el('source').value.trim()
 if(!s||s.length>50000)throw Error('Use 1–50,000 characters.')
 const chunks=s.split(/\n+|(?<=[.!?])\s+/).flatMap(x=>x.match(/.{1,600}(?:\s|$)|.{1,600}/g)||[]).filter(s=>s.trim())
 if(!chunks.length||chunks.length>300)throw Error('Use 1–300 passages.')
 return index=chunks.map((text,i)=>({text,id:i+1,...vector(text)}))
}
function rank(question){
 const q=vector(question),norm=v=>Math.hypot(...Object.values(v))||1
 return build().map(p=>{
 const sem=Object.keys(q.vec).reduce((a,k)=>a+p.vec[k]*q.vec[k],0)/norm(q.vec)/norm(p.vec)
 const matches=q.words.filter(w=>p.words.includes(w))
 const lex=matches.length/(Math.sqrt(p.words.length*q.words.length)||1)
 const plans=question.match(/\b(basic|pro|plus|premium|enterprise)\b/ig)||[]
 return {...p,score:.45*sem+.55*lex,lex,sem,ok:plans.every(w=>p.words.includes(w.toLowerCase()))&&matches.some(w=>!['basic','pro','plan','long','many','much','days','free'].includes(w))}
 }).filter(p=>p.ok&&p.score>.15).sort((a,b)=>b.score-a.score).slice(0,3)
}
async function ask(){
 const start=performance.now(),q=el('query').value.trim(),v=++version
 const out=el('answer'),sources=el('sources')
 sources.replaceChildren();out.textContent='Searching…';el('stats').textContent=''
 try{
 if(!q)throw Error('Type a question.')
 const rows=rank(q)
 for(const p of rows){
 const a=document.createElement('article')
 a.textContent='['+p.id+'] '+origin+' · lexical '+p.lex.toFixed(2)+' · topic '+p.sem.toFixed(2)+'\n'+p.text
 sources.append(a)
 }
 let mode='Extractive',answer='No reliable match. Add a source or rephrase.'
 if(rows.length){
 const top=rows[0],numbers=t=>(t.match(/\d+(?:\.\d+)?/g)||[]).join(',')
 const conflict=rows.slice(1).some(p=>top.score-p.score<.12&&numbers(top.text)&&numbers(p.text)&&numbers(top.text)!==numbers(p.text))
 if(conflict)answer='Possible conflicting values. Review the passages below.'
 else{
 answer=top.text+' ['+top.id+']'
 if(el('generate').checked&&await availableLM()){
 try{
 const text=await roleLM('Answer briefly from the first passage only. End with its bracketed numeric ID. No other sources.',{question:q,evidence:rows.map(({id,text})=>({id,text}))})
 const suffix='['+top.id+']',body=text.slice(0,-suffix.length)
 if(text.endsWith(suffix)&&body.trim()&&!body.includes('[')&&numbers(body)===numbers(top.text)&&tokens(body).every(w=>top.words.includes(w))){
 answer=text;mode='Local LLM · checked draft'
 }else mode='Draft failed checks · exact quote'
 }catch{mode='Model unavailable · exact quote'}
 }
 }
 }
 if(v!==version)return
 out.textContent=answer
 el('stats').textContent=mode+' · '+index.length+' passages · '+Math.round(performance.now()-start)+' ms · $0 API spend'
 }catch(e){if(v===version)out.textContent=e.message}
}
el('askDoc').onclick=ask
Promise.race([availableLM(),new Promise(r=>setTimeout(()=>r(false),4000))]).then(b=>{el('generate').disabled=!b;el('model').textContent=b?'On-device generation available. Check claims against the source.':'Exact quotes enabled. Generation requires an installed browser LanguageModel.'})
function replace(s,name){
 if(!s.trim()||s.length>50000)throw Error('Use selectable text up to 50,000 characters.')
 invalidate();el('source').value=s;origin=name;note(name+' · '+s.length+' characters')
}
el('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
 if(f.size>5000000)throw Error('Choose a smaller document.')
 if(!/\.pdf$/i.test(f.name))return replace(await f.text(),f.name)
 note('Reading PDF…')
 const base='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/'
 const pdf=await import(base+'pdf.min.mjs')
 pdf.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs'
 const doc=await pdf.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise
 try{
 if(doc.numPages>50)throw Error('Use up to 50 pages.')
 const lines=[]
 for(let i=1;i<=doc.numPages;i++)lines.push((await (await doc.getPage(i)).getTextContent()).items.map(x=>x.str).join(' '))
 replace(lines.join('\n'),f.name)
 }finally{await doc.destroy()}
 }catch(e){note('Import failed. '+e.message+' Paste the text instead.')}
}
el('fetchPage').onclick=async()=>{
 try{
 const u=new URL(el('url').value)
 if(u.protocol!=='https:')throw Error()
 const r=await fetch(u,{credentials:'omit',signal:AbortSignal.timeout(8000)})
 if(!r.ok||!r.headers.get('content-type')?.includes('text/')||+r.headers.get('content-length')>2000000)throw Error()
 const s=await r.text()
 if(s.length>2000000)throw Error()
 const d=new DOMParser().parseFromString(s,'text/html')
 d.querySelectorAll('script,style,noscript,nav,footer,img,iframe').forEach(n=>n.remove())
 replace((d.querySelector('main')||d.body).textContent.trim(),u.hostname)
 }catch{note('Page unavailable or too large. Paste the relevant text instead.')}
}
async function storage(op){
 const db=await new Promise((ok,no)=>{
 const r=indexedDB.open('relay-vectors-v1',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('chunks')
 r.onsuccess=()=>ok(r.result);r.onerror=no
 })
 try{return await new Promise((ok,no)=>{
 const tx=db.transaction('chunks','readwrite'),s=tx.objectStore('chunks')
 const req=op==='clear'?s.clear():op==='save'?s.put({origin,index,text:el('source').value},1):s.get(1)
 tx.oncomplete=()=>ok(req.result);tx.onabort=no
 })}finally{db.close()}
}
el('saveIndex').onclick=async()=>{try{build();await storage('save');note('Saved locally · '+index.length+' vectors')}catch{note('Could not save. Check the source and browser storage.')}}
el('clearIndex').onclick=async()=>{invalidate();for(const id of ['source','file','url','query'])el(id).value=''
 try{await storage('clear');note('Local index cleared.')}catch{note('Could not clear storage. Check browser settings.')}}
storage('load').then(row=>{if(row&&!version){replace(row.text,row.origin);index=row.index;note('Restored local index')}}).catch(()=>note('Storage unavailable. Working in memory.'))
})()
