const $=id=>document.getElementById(id)
const engine=createEngine(KB,docs,router)
function add(parent,tag,text=''){
 const e=document.createElement(tag);e.textContent=text;parent.append(e);return e
}
function line(parent,label){
 const row=add(parent,'div');row.className='line';add(row,'div',label);return row
}
function render(){
 $('out').replaceChildren();$('rank').replaceChildren()
 try{
  const result=engine.run($('query').value,$('plan').value,$('extra').value)
  const raw=result.baseline[0],left=add($('out'),'article'),right=add($('out'),'article')
  add(left,'small','Word overlap / Top hit')
  add(left,'h3',raw.raw?raw.quote:'No overlap')
  if(raw.raw)add(left,'p',raw.id+' · '+raw.title+' · '+(raw.active?'Active':'Archived'))
  add(right,'small',result.status==='answer'?'Relay / Cited answer':'Relay / Human review')
  add(right,'h3',result.reason)
  for(const d of result.refs)add(right,'p','['+d.id+'] '+d.title+' · '+d.quote)
  add($('rank'),'p','Top topic scores · '+result.intent.slice(0,3).map(t=>t.topic+' '+t.score.toFixed(2)).join(' / '))
  for(const d of result.sorted){
   const row=line($('rank'),d.id+' · '+d.title+' · '+d.quote)
   add(row,'p',d.excluded+' · '+d.raw+' shared terms · cosine '+d.similarity.toFixed(3))
  }
 }catch(e){add($('out'),'article',e.message)}
}
function mark(k){[...$('examples').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)))}
function setCase(q,p,extra='',k=-1){
 $('query').value=q;$('plan').value=p;$('extra').value=extra;$('file').value=''
 $('edit').open=false;$('trace').open=false;mark(k);render()
}
scenarios.forEach(([name,q,p,c],k)=>{
 const b=add($('examples'),'button',name)
 b.onclick=()=>setCase(q,p,c?'Pro | trial | 21 | active | Release bulletin':'',k)
})
$('topics').textContent='Plans: Basic, Pro. Topics and units: '+Object.entries(KB).map(([k,v])=>k+' ('+v[1]+')').join(', ')+'.'
document.querySelector('form').onsubmit=e=>{e.preventDefault();render()}
function dirty(){mark(-1);$('out').textContent='Inputs changed. Check evidence to refresh.';$('rank').replaceChildren()}
$('query').oninput=$('extra').oninput=dirty
$('plan').onchange=()=>{mark(-1);render()}
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 dirty()
 if(file.size>20000){$('out').textContent='Select a text file under 20 KB.';return}
 try{$('extra').value=await file.text();render()}catch{$('out').textContent='Unable to read the file.'}
}
$('apply').onclick=render
$('clear').onclick=()=>{$('extra').value='';$('file').value='';mark(-1);render()}
for(const [title,n,total] of report.measures)add(line($('metrics'),title),'b',n+' / '+total)
$('finding').textContent='Filtering archived and wrong-plan records made the biggest difference. Adding the topic model and checks gained one correct source over filtered word overlap. All three misses were unnecessary referrals. Baselines break ties in file order.'
function cases(only){
 $('cases').replaceChildren()
 for(const c of report.results.filter(c=>!only||!c.pass)){
  const row=line($('cases'),c.question+' · '+c.plan)
  add(row.firstChild,'p','Expected '+c.expected+' · Returned '+c.actual)
  add(row,'button','Replay').onclick=()=>{setCase(c.question,c.plan,c.extra);$('demo').scrollIntoView();$('query').focus({preventScroll:true})}
 }
}
$('all').onclick=()=>cases(false);$('misses').onclick=()=>cases(true)
cases(true);$('examples').firstChild.click()
const replay=new URLSearchParams(location.search).get('case')
if(replay!==null&&/^\d+$/.test(replay)&&challenge[+replay]){
 const {q,p,extra}=challenge[+replay]
 setCase(q,p,extra)
}
