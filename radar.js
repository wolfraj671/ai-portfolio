export {}
                                                                              
                                     
                                                                                   
                                                                                                       
                                                                                                                      
                                                                                                     
const form=document.querySelector                 ('#scan') 
const repo=document.querySelector                  ('#repo') 
const button=document.querySelector                   ('#run') 
const output=document.querySelector             ('#report') 
const statusLine=document.querySelector             ('#status') 
function add(parent            ,tag       ,content='',style=''){
  const element=document.createElement(tag)
  element.textContent=content
  element.className=style
  parent.append(element)
  return element
}
function link(parent            ,item       ,title       ){
  const a=add(parent,'a',title)                     
  if(item.url.startsWith('https://github.com/'))a.href=item.url
}
function render(data       ){
  statusLine.textContent='Retrieved '+new Date(data.retrieved).toLocaleString()+' · '+data.repo+' · '+(data.language||'Mixed')+' · '+data.stars+' stars'
  for(const message of data.warnings)add(output,'p',message,'warn')
  if(!data.count){add(output,'h2','No open issues in this sample.');return}
  const strip=add(output,'div','','metrics')
  const pairs=new Set(data.rows.flatMap(r=>r.pair?[[r.issue.number,r.pair.item.number].sort().join('/')]:[]))
  for(const [value,name] of [[data.count,'Open issues'],[data.historical,'Closed issues'],[data.semantic?pairs.size:'—','Possible pairs'],[data.passages,'README excerpts']]){
    const cell=add(strip,'div')
    add(cell,'strong',String(value));add(cell,'span',String(name))
  }
  if(data.decision){
    const d=data.decision
    const box=add(output,'section','','focus')
    add(box,'small','Model recommendation · retrieve_evidence(#'+d.number+')')
    add(box,'h2',d.action)
    add(box,'p','“'+d.quote+'”')
    link(box,data.rows.find(r=>r.issue.number===d.number) .issue,'Review issue #'+d.number)
  }
  add(output,'h2','Review queue')
  add(output,'p',data.semantic?'Ranked by priority labels (+5), possible matches (+2) and comments (up to 4). Similarity is a lead, not proof of duplication.':'Only public issue metadata is available.')
  for(const [i,row] of data.rows.entries()){
    const x=row.issue
    const card=add(output,'article')
    add(card,'small','Rank '+(i+1)+' · '+row.score+' points · '+x.comments+' comments'+(row.urgent?' · priority label':''))
    link(add(card,'h3'),x,'#'+x.number+' '+x.title)
    if(x.labels.length)add(card,'p',x.labels.join(' / '),'labels')
    if(x.body)add(card,'p',x.body)
    if(row.pair)link(card,row.pair.item,'Possible duplicate · #'+row.pair.item.number+' '+row.pair.item.title+' ('+row.pair.score.toFixed(2)+')')
    if(row.review)link(card,row.review.item,'Review only · #'+row.review.item.number+' '+row.review.item.title+' ('+row.review.score.toFixed(2)+'). Below the duplicate threshold.')
    const details=add(card,'details')
    add(details,'summary','Evidence and next step')
    for(const note of x.notes||[])link(add(details,'p'),note,'Comment · '+note.body)
    for(const m of [row.history,row.doc]){
      if(!m)continue
      link(add(details,'p'),m.item,(m.item.number?'Nearest closed issue #'+m.item.number:'Nearest README passage')+' · '+m.score.toFixed(2))
      add(details,'p',m.item.number?m.item.title:m.item.body)
    }
    add(details,'p',(row.pair||row.review)?'Compare the affected versions and reproduction steps before linking these reports.':'Request a minimal example and check the affected version.','labels')
  }
}
// Reuse a successful report only in this tab, for at most two minutes.
let lastReport                                             
form.onsubmit=async e=>{
  e.preventDefault()
  output.replaceChildren()
  button.disabled=true
  statusLine.textContent='Reading public GitHub issues and comparing evidence…'
  try{
    const url=repo.value.trim()
    if(lastReport?.url===url && Date.now()-lastReport.at<120000){
      render(lastReport.data)
      statusLine.textContent+=' · Cached in this tab for two minutes'
      return
    }
    const endpoint='/api/radar?url='+encodeURIComponent(url)
    const signal=AbortSignal.timeout(60000)
    let response=await fetch(endpoint,{signal})
    if(response.status===429){
      statusLine.textContent='Shared quota reached. Reading public issues directly from GitHub…'
      const modulePath='./collector.js'
      const {collect,repository}=await import(modulePath)
      try{
        const sample=await collect(repository(url),(path       ,init            )=>fetch(path,{...init,signal}))
        response=await fetch(endpoint,{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(sample)})
      }catch(error){
        statusLine.textContent=error instanceof Error?error.message:'GitHub unavailable.'
        return
      }
    }
    const data=await response.json()
    if(!response.ok)statusLine.textContent=data.error||'Request unavailable.'
    else {
      if(data.decision||data.count===0)lastReport={url,at:Date.now(),data}
      render(data)
    }
  }catch{statusLine.textContent='Analysis unavailable. Check your connection and try again.'}
  finally{button.disabled=false}
}
