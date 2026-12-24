// Fictional product. The examples below are training phrases, separate from evaluation.
const KB = {
 trial:['trial duration','days','free trial duration|length of trial period|how many days can I try it|how long is the trial|try before paying|test drive duration|trial expiry|evaluation period|when does trial expire|how long can I evaluate'],
 storage:['storage allowance','GB','storage allowance|drive space|how much cloud storage|total storage capacity|disk quota|how many gigabytes can I store|file space|cloud space|storage limit|space for files'],
 seats:['team size','seats','number of team members|seat cap|users per team|how many teammates can join|staff accounts|how many people can I invite|user limit|maximum seats|collaborators allowed|team size'],
 history:['revision history','days','revision history|how long are versions kept|version history duration|restore previous versions|document history|recover an old revision|edit history|days of history|past versions|version retention'],
 trash:['trash retention','days','trash retention|recover deleted files|how long is trash kept|restore deleted items|recycle bin duration|how long before permanent deletion|recover after deletion|deleted file recovery|trash expiry|deleted documents'],
 upload:['single upload limit','MB','single upload limit|maximum file size|attachment size|largest upload|how big can a file be|maximum megabytes per file|how large can attachments be|size of one file|upload cap|file size limit'],
 support:['first response time','hours','first response time|when will support reply|support response hours|how long before a human answers|help desk turnaround|ticket reply time|support wait|support speed|how fast does support respond|contact response'],
 sessions:['session timeout','minutes','session timeout|automatic logout|idle time|inactive session length|how long until signed out|inactivity timeout|sign out after inactivity|session expires|idle logout|auto logout']
}
const records=[
 ['trial','How long is the free trial?',30,60],
 ['storage','Cloud storage per workspace',5,100],
 ['seats','Team seat allowance',3,20],
 ['history','Revision history window',7,90],
 ['trash','Deleted file recovery',14,30],
 ['upload','Maximum upload size per file',20,250],
 ['support','First reply from support',48,4],
 ['sessions','Automatic logout after inactivity',15,60]
]
const docs=[{id:'A01',topic:'trial',plan:'Pro',title:'How long is the free trial on Pro?',value:30,active:false}]
for(const [topic,title,a,b] of records)for(const plan of ['Basic','Pro']){
 const value=topic==='trial'?(plan==='Basic'?7:14):plan==='Basic'?a:b
 docs.push({id:'D'+String(docs.length).padStart(2,'0'),topic,plan,title:topic==='trial'?'Evaluation period':title,value,active:true})
}
const scenarios=[
 ['Stale guide','How long is the free trial on Pro?', 'Pro',false],
 ['Conflicting update','How long is the free trial on Pro?', 'Pro',true],
 ['No evidence','Can I pay by bank transfer?', 'Pro',false],
 ['Different plan','How much space for files?', 'Basic',false]
]
if(typeof module!=='undefined')module.exports={KB,docs,scenarios}
