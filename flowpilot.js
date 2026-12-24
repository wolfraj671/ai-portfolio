'use strict'
const get=id=>document.getElementById(id)
const token=sessionStorage.flowKey ||= Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')
const notice=msg=>get('message').textContent=msg
function trace(msg){
  const li=document.createElement('li')
  li.textContent=new Date().toLocaleTimeString()+' · '+msg
  get('log').prepend(li)
}
async function request(data,simulate=false){
  for(let i=0;i<3;i++){
    try{
      if(simulate&&i===0)throw Error('Simulated outage')
      const r=await fetch('/api/flow',{method:'POST',headers:{'Content-Type':'application/json','X-Flow-Key':token},body:JSON.stringify(data),signal:AbortSignal.timeout(7000)})
      if(r.status>=500)throw Error('Service unavailable')
      const result=await r.json()
      if(!r.ok)throw Object.assign(Error(result.error),{stop:true})
      return result
    }catch(e){
      if(e.stop||i===2)throw e
      trace(e.message+' · retry '+(i+1))
      await new Promise(resolve=>setTimeout(resolve,500*2**i))
    }
  }
}
function action(parent,label,fn){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=async()=>{b.disabled=true;try{await fn()}catch(err){notice(err.message)}finally{b.disabled=false}}
  parent.append(b)
}
async function list(){
  const rows=await request({action:'list'})
  const target=get('inbox')
  target.replaceChildren()
  get('count').textContent=rows.length+(rows.length===1?' record':' records')+' · '+rows.filter(r=>r.state==='pending').length+' awaiting review'
  if(!rows.length)target.textContent='Process a question to create the first record.'
  for(const r of rows){
    const card=document.createElement('article')
    for(const [tag,text] of [['small',r.state+' · '+new Date(r.created).toLocaleTimeString()],['h3',r.topic],['p',r.draft],['code',r.event]]){
      const child=document.createElement(tag);child.textContent=text;card.append(child)
    }
    const group=document.createElement('div');group.className='tools';card.append(group)
    if(r.state==='pending')for(const [label,state] of [['Approve draft','approved'],['Reject','rejected']])action(group,label,async()=>{
      await request({action:state,event:r.event})
      trace(state+' · '+r.event);notice(state==='approved'?'Approved for export. No email sent.':'Rejected. No email sent.')
      await list()
    })
    if(r.state==='approved')action(group,'Export approved draft',()=>{
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([r.draft],{type:'text/plain'}));a.download='draft-'+r.event+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
    })
    target.append(card)
  }
}
let last,failed
async function processEvent(replay){
  const input={action:'receive',question:get('question').value.trim(),plan:get('plan').value}
  const data=replay?last:failed&&failed.question===input.question&&failed.plan===input.plan?failed:{...input,event:crypto.randomUUID()}
  get('run').disabled=get('repeat').disabled=true
  try{
    trace('Received · '+data.event)
    const r=await request(data,get('outage').checked)
    last=data;failed=null
    trace(r.duplicate?'Duplicate ignored':'Classified · '+r.topic)
    notice(r.duplicate?'Existing record preserved. No duplicate created.':r.reason+' Draft queued for review.')
    await list()
  }catch(e){if(!replay)failed=data;notice(e.message)}
  finally{get('run').disabled=false;get('repeat').disabled=!last}
}
get('run').onclick=()=>processEvent(false)
get('repeat').onclick=()=>processEvent(true)
get('refresh').onclick=()=>list().catch(e=>notice(e.message))
get('issue').onclick=()=>{get('question').value='How many days is the free trial on the Plus plan?'}
get('connect').onclick=async()=>{
  try{await navigator.clipboard.writeText(token);notice('Workspace key copied. Keep it private.')}catch{notice('Clipboard permission is required.')}
}
list().catch(()=>notice('Use the hosted demo to access the workflow database.'))
