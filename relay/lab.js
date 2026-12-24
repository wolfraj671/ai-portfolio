'use strict'
const field = id => document.getElementById(id)
const searchPanel=field('matches')
field('documents').onchange=async event=>{
  const file=event.target.files[0]
  if(!file)return
  field('passages').value=''
  searchPanel.replaceChildren()
  try{
    if(file.size>50000||!/[.](md|txt)$/i.test(file.name))throw Error()
    field('passages').value=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
    searchPanel.textContent='Loaded locally. Choose Find passages.'
  }catch{searchPanel.textContent='Choose a UTF-8 .txt or .md file of at most 50 KB.'}
}
for(const id of ['terms','passages'])field(id).oninput=()=>searchPanel.replaceChildren()
field('find').onclick=()=>{
  searchPanel.replaceChildren()
  try{
    const hits=engine.search(field('terms').value,field('passages').value)
    if(!hits.length)searchPanel.textContent='No strong matches. Try a question about a supported policy.'
    for(const hit of hits){
      const entry=add(searchPanel,'article')
      add(entry,'small','Passage '+hit.id+' · topic '+hit.semantic.toFixed(2)+' · terms '+hit.lexical.toFixed(2))
      add(entry,'p',hit.passage)
    }
  }catch(e){searchPanel.textContent=e.message}
}
async function post(path,data){
  const res=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(8000)})
  if(!res.ok)throw Error()
  return res.json()
}
let version=0
const invalidate=()=>{version++;field('remote').textContent='';field('vote').hidden=true}
for(const id of ['query','plan','extra','file'])field(id).addEventListener('input',invalidate)
for(const id of ['examples','cases','clear'])field(id).addEventListener('click',invalidate)
field('server').onclick=async()=>{
  invalidate()
  const current=version,box=field('remote')
  const question=field('query').value.trim(),plan=field('plan').value
  if(!question||field('extra').value.trim()){
    box.textContent='Enter a question and clear any added records first. Uploaded content stays on this device.'
    return
  }
  box.textContent='Checking the hosted model…'
  field('server').disabled=true
  try{
    const r=await post('answer',{question,plan})
    if(current!==version)return
    box.textContent='Server · '+r.reason+' '+r.refs.map(d=>'['+d.id+']').join(' ')
    field('vote').hidden=false
  }catch{if(current===version)box.textContent='Server unavailable. Use Check evidence to run locally.'}
  finally{field('server').disabled=false}
}
field('vote').onclick=async e=>{
  if(!e.target.dataset.vote)return
  const current=version
  field('vote').hidden=true
  try{
    await post('feedback',{vote:e.target.dataset.vote})
    if(version===current)field('remote').textContent+=' Thanks. Rating recorded.'
  }catch{
    if(version===current){field('vote').hidden=false;field('remote').textContent+=' Rating could not be saved.'}
  }
}
