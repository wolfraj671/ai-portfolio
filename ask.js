const ask=document.querySelector('#ask'),search=ask.querySelector('textarea')
const notes=[
 ['CV & availability','cv.html','I’m seeking a working student role for 15–20 hours weekly, remote or near Frankfurt. I’m based in Aschaffenburg, Germany.','hours hire job location resume hiring available'],
 ['Mailbutler','#experience','In 2026 I tested email workflows across Apple Mail, Outlook and Gmail and migrated around 100 English support articles to Intercom.','qa experience work software testing career support'],
 ['IssueRadar','issueradar.html','Compare public GitHub issues with BGE embeddings and inspect the evidence behind a suggested action.','agent tools RAG TypeScript'],
 ['HELIOS motor simulation','lab.html?helios','This Python model classifies synthetic motor readings. You can compare heat and vibration faults or disable a sensor.','industrial machine learning neural network projects'],
 ['Ink / 08','lab.html?ink','A Python neural network classified 354 of 360 held-out digit images correctly. Its six errors are available to replay.','vision metrics machine learning mistakes projects'],
 ['Education & languages','cv.html','I study Software Design International at TH Aschaffenburg. My languages are English C1, German A2 and native Urdu.','degree university studies speak language'],
 ['Learning guide','guide.html','The guide covers model evaluation, nearest neighbours and retrieval.','skills learn code'],
 ['Get in touch','#contact','Email me or visit my LinkedIn profile.','contact connect'],
]
notes.push(['Technical scope','guide.html','The digit and motor models run in the browser. HELIOS uses synthetic data. The demos do not establish production ML experience.','limitations gaps weaknesses production limitations risks'],
 ['Tools','cv.html','The CV includes Java coursework, Python, Git, Jira, Intercom, SQLite, HubSpot integrations and Cloudflare Workers.','stack skills tools javascript'],
 ['FlowPilot','flowpilot.html','Route a webhook to a human reviewer using n8n and a SQL queue.','n8n automation'],['GridPulse','gridpulse.html','Compare German electricity prices and weather.','forecast Python energy'])
notes.push(['Relay','relay/','Relay uses a trained topic classifier, version checks and cited answers. It includes a local FastAPI adapter, unit tests and a Dockerfile. The default demo runs locally. The optional Worker endpoint runs the same model on the server.','Python retrieval scikit-learn automation evaluation support'])
const historyBox=document.querySelector('#matches'),form=document.querySelector('#question'),send=form.querySelector('button')
let previous='',turn=0
function reply(txt){return node('p',txt,historyBox)}
function cite(i){const [title,url,body]=notes[i],a=node('a','',historyBox);a.href=url;a.className='found';node('b',title,a);node('p',body,a)}
function resetChat(){turn++;previous='';historyBox.replaceChildren();search.value='';send.disabled=false;search.focus()}
notes.push(['Helios AI','#experience','At Helios AI, I ran backend workflows in n8n from February to September 2025. The loops passed AI results to the next step so the team could process successive items without starting each one manually.','n8n automation employer experience career'])
const tech={'n8n':13,'AI automation':13,'Python':4,'OpenAI':-1,'SQLite':9,'JavaScript':9,'Java':9,'Git':9,'Jira':9,'Intercom':1,'QA':1,'Testing':1,'Cloudflare':9,'machine learning':3,'neural network':4,'German':5,'English':5,'HubSpot':9,'retrieval':10,'scikit-learn':4,'HTML':3,'CSS':3,'React':-1,'Docker':12,'Kubernetes':-1,'PyTorch':-1,'LangChain':-1,'AWS':-1,'Azure':-1,'FastAPI':12,'MCP':-1,'PostgreSQL':-1,'TensorFlow':-1,'LLM':2,'RAG':2,'SQL':10,'TypeScript':2}
function compare(q){
 const keys=Object.keys(tech).filter(k=>new RegExp('(^|[^a-z])'+k.trim()+'([^a-z]|$)','i').test(q))
 if(!keys.length){reply('No recognized skills. Try Python, QA or Docker.');return}
 for(const k of keys){
 const i=tech[k],a=node(i<0?'p':'a',k.trim()+' · '+(i<0?'No direct evidence':notes[i][0]),historyBox)
 if(i>=0){a.href=notes[i][1];a.className='found'}
 }
 reply('Exact term matches only. Verify proficiency, seniority and language levels separately. German A2, English C1.')
}
form.onsubmit=async e=>{
 e.preventDefault();const q=search.value.trim();if(!q||send.disabled)return
 const id=++turn
 node('b',q,historyBox).className='bubble';search.value=''
 if(document.querySelector('#fit').checked)compare(q)
 else{
 const follow=/\b(it|that|this|those|there|its|more|they|them)\b/i.test(q)
 const context=follow?previous:''
 const query=q.replace(/\b(work|worked|jobs|employment)\b/gi,'experience').replace(/\b(speak|studying|studies|university)\b/gi,'education').replace(/\b(based|live)\b/gi,'location')
 const docs=notes.map(([title,url,body,tags])=>title+' '+tags+' '+body)
 const hits=rankDocs(query+' '+context,docs).slice(0,3)
 if(!hits.length)reply('I can’t verify that from the portfolio. Try asking about Mailbutler, Python or availability.')
 else{
 previous=notes[hits[0].i][0];send.disabled=true
 const status=reply('Checking the portfolio…')
 if(await availableLM()){
 try{
 const result=await roleLM('Answer in English in two sentences using only the supplied facts. Refer to Ali in third person. If evidence is insufficient, say so. Never infer proficiency.',{question:q,context,facts:hits.map(r=>notes[r.i][2])})
 if(id!==turn)return
 status.textContent='On-device AI summary · '+result
 }catch{status.textContent='Matching portfolio evidence'}
 }else status.textContent='Matching portfolio evidence'
 if(id!==turn)return
 hits.forEach(r=>cite(r.i));send.disabled=false
 }}
 historyBox.scrollTop=historyBox.scrollHeight;search.focus()
}
function openSearch(){ask.showModal();resetChat()}
document.querySelector('#dismiss').onclick=()=>ask.close()
document.querySelector('#reset').onclick=resetChat
historyBox.onclick=e=>{if(e.target.closest('a'))ask.close()}
document.querySelector('.quick').onclick=document.querySelector('#askBtn').onclick=openSearch
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!document.querySelector('dialog[open]'))openSearch()}})
document.querySelectorAll('#examples button').forEach(button=>button.onclick=()=>{document.querySelector('#fit').checked=false;search.value=button.textContent;form.requestSubmit()})
search.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit()}}
