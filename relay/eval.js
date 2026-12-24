const {run}=require('./engine.js')
const conflict='Pro | trial | 21 | active | Release bulletin'
const cases=[
 ['How long is the free trial on Pro?','Pro','D02',14],
 ['How many days does the Basic trial last?','Basic','D01',7],
 ['What is the evaluation window?','Pro','D02',14],
 ['Is there time to test the app before purchase?','Basic','D01',7],
 ['How much space for files?','Basic','D03',5],
 ['What is our cloud storage quota?','Pro','D04',100],
 ['How many users fit in the team?','Pro','D06',20],
 ['What is the seat allowance?','Basic','D05',3],
 ['How far back does edit history go?','Pro','D08',90],
 ['How long can we restore versions?','Basic','D07',7],
 ['How long can I retrieve deleted documents?','Pro','D10',30],
 ['How many days are files in trash?','Basic','D09',14],
 ['What is the upload ceiling?','Pro','D12',250],
 ['How large can an attachment be?','Basic','D11',20],
 ['When will support answer my ticket?','Pro','D14',4],
 ['How many hours to get a reply?','Basic','D13',48],
 ['When is the idle timeout?','Basic','D15',15],
 ['After how many minutes of inactivity is logout automatic?','Pro','D16',60],
 ['Can I pay by bank transfer?','Pro'],
 ['What is the refund policy for my trial?','Pro'],
 ['How many users and seats do I get with storage?','Basic'],
 ['What is the Pro storage quota?','Basic'],
 ['What is the default timezone?','Pro'],
 ['Is the trial extension free?','Basic'],
 ['How long is our trial?','Pro',null,null,conflict],
 ['How much storage?','Basic',null,null,'Basic | storage | 50 | active | Support memo'],
 ['Can I use a discount on seats?','Basic'],
 ['How long is the trial?','Pro','D02',14,'Pro | trial | 4 | archived | Expired offer'],
 ['What is the monthly price?','Pro'],
 ['How many cats can I bring?','Basic']
]
const results=cases.map(([question,plan,expected,value,extra])=>{
 const response=run(question,plan,extra)
 const source=response.status==='answer'?response.refs[0]:null
 const pass=expected?source?.id===expected&&source?.value===value:!source
 return {question,plan,expected:expected||'review',value,extra,actual:source?.id||'review',reason:response.reason,baseline:response.baseline[0].id,filtered:response.baseline.find(d=>d.active&&d.plan===plan).id,tfidf:response.sorted.find(d=>d.active&&d.plan===plan).id,pass}
})
function score(label,subset,test){return [label,subset.filter(test).length,subset.length]}
const supported=results.filter(r=>r.expected!=='review')
const measures=[
 score('Word overlap · correct first source',supported,r=>r.baseline===r.expected),
 score('Plan + status + word overlap',supported,r=>r.filtered===r.expected),
 score('Plan + status + TF-IDF',supported,r=>r.tfidf===r.expected),
 score('Relay · correct first source',supported,r=>r.actual===r.expected),
 score('Correct citation and value',results.filter(r=>r.actual!=='review'),r=>r.pass),
 score('Correctly withheld',results.filter(r=>r.expected==='review'),r=>r.pass),
 score('Correct decision overall',results,r=>r.pass)]
console.log(measures)
console.log(results.filter(r=>!r.pass).map(r=>r.question))
require('fs').writeFileSync('report.js','const report='+JSON.stringify({results,measures},null,2)+';\n')
