// Fixed after v4. New author-created challenge questions, not customer data.
const examples=[
 ['What is the duration of a trial membership?', 'Pro','D02'],
 ['How many days may we evaluate Basic?', 'Basic','D01'],
 ['What is our maximum disk space?', 'Basic','D03'],
 ['What is the cloud storage limit on Pro?', 'Pro','D04'],
 ['How many people can join my team?', 'Basic','D05'],
 ['How many seats are included with Pro?', 'Pro','D06'],
 ['How many days of version history are saved?', 'Basic','D07'],
 ['What is my revision retention period?', 'Pro','D08'],
 ['How long before trash gets emptied?', 'Basic','D09'],
 ['How many days to recover a deleted folder?', 'Pro','D10'],
 ['How large can one upload be?', 'Basic','D11'],
 ['How big can each attachment be?', 'Pro','D12'],
 ['What is the expected support response time?', 'Basic','D13'],
 ['How fast should I expect a ticket reply?', 'Pro','D14'],
 ['What is the inactivity limit?', 'Basic','D15'],
 ['How many minutes can my session sit idle?', 'Pro','D16'],
 ['How much does trial membership cost?', 'Basic'],
 ['What is the upload limit on Enterprise?', 'Pro'],
 ['How many seats were occupied yesterday?', 'Basic'],
 ['How many days of the trial have I already used?', 'Pro'],
 ['What is the time to resolve a support ticket?', 'Basic'],
 ['Where are my deleted files stored?', 'Pro'],
 ['How much storage do I have left?', 'Basic'],
 ['What is the trial duration and storage quota?', 'Pro'],
 ['How many times can I restart the trial?', 'Basic'],
 ['How long is the trial on Basic?', 'Pro'],
 ['What is the quota for my storage?', 'Pro',null,'Pro | storage | 50 | active | Other listing'],
 ['How many users are allowed in my team?', 'Pro',null,'Pro | seats | 15 | active | Conflicting update'],
 ['What is the idle timeout?', 'Pro','D16','Pro | sessions | 5 | archived | Old memo'],
 ['What is the maximum size for an upload?', 'Basic','D11','Pro | upload | 300 | active | Other plan']
]
const {run}=require('./engine.js')
const rows=examples.map(([q,p,expected,extra])=>{
 const r=run(q,p,extra)
 return {q,p,expected:expected||'review',extra,baseline:r.sorted.find(d=>d.active&&d.plan===p).id,actual:r.status==='review'?'review':r.refs[0].id}
})
const out=JSON.stringify(rows,null,2)
if(process.argv.includes('--freeze'))require('fs').writeFileSync('initial.json',out)
else require('fs').writeFileSync('challenge-report.js','const challenge='+out+';\nconst initial='+require('fs').readFileSync('initial.json','utf8')+';\n')
console.log(rows.filter(r=>r.actual===r.expected).length,rows.filter(r=>r.actual!==r.expected).map(r=>[r.q,r.actual]))
