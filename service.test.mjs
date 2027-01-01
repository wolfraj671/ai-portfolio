import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const db = new DatabaseSync(':memory:')
db.exec(readFileSync('0000_totals.sql','utf8'))
db.exec(readFileSync('0001_inbox.sql','utf8'))
const DB = {prepare(sql){
  const stmt=db.prepare(sql)
  function bind(...args){return {bind,run(){let r=stmt.run(...args);return {...r,meta:r}},first:()=>stmt.get(...args),all:()=>({results:stmt.all(...args)})}}return bind()
}}
const {default:worker}=await import(pathToFileURL(process.argv[2]||'../worker/index.js'))
const run=(path,data)=>worker.fetch(new Request('https://example.org'+path,data?{
 method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{}),{DB})
test('API status and counts',async()=>{
  assert.equal((await (await run('/api/health')).json()).source,'D02')
  for(const [question,status] of [['How long is the trial on the Plus plan?','review'],['How long is the free trial on Pro?','answer']]){
    assert.equal((await (await run('/api/answer',{question,plan:'Pro'})).json()).status,status)
  }
  assert.equal((await run('/api/feedback',{vote:'helpful'})).status,200)
  assert.deepEqual(await (await run('/api/stats')).json(),{review:1,answer:1,helpful:1})
})
test('reject invalid inputs',async()=>{
  assert.equal((await run('/api/answer',{plan:'Other',question:'trial'})).status,422)
  assert.equal((await run('/api/feedback',{vote:'invalid'})).status,422)
  assert.equal((await run('/api/answer',{question:'x'.repeat(4100)})).status,413)
  assert.equal((await run('/missing')).status,404)
})
test('all pages, downloads and worker assets',async()=>{
  for(const p of ['/','/relay/','/lab?ink','/research','/journal','/guide','/cv','/de','/studies','/Ali_Hassan_AI_CV.pdf','/relay-source.zip','/lab-source.zip']){
    const response=await run(p)
    assert.equal(response.status,200,p)
    assert.ok((await response.arrayBuffer()).byteLength>900,p)
  }
})
test('FlowPilot isolates queues, deduplicates retries and makes decisions final',async()=>{
 const call=(action,key='a'.repeat(64),event='test',question='How long is the free trial on Pro?')=>worker.fetch(new Request('https://example.org/api/flow',{method:'POST',headers:{'Content-Type':'application/json','X-Flow-Key':key},body:JSON.stringify({action,event,question,plan:'Pro'})}),{DB})
 assert.equal((await call('list','bad')).status,401)
 assert.equal((await call('receive')).status,201)
 assert.equal((await (await call('receive')).json()).duplicate,true)
 assert.deepEqual(await (await call('list','f'.repeat(64))).json(),[])
 assert.equal((await call('approved')).status,200)
 assert.equal((await call('rejected')).status,409)
 assert.match((await (await call('receive',undefined,'two','How long is the trial on Plus?')).json()).topic,/manual/)
 assert.equal((await call('rejected',undefined,'two')).status,200)
 db.exec('UPDATE flow_events SET created=0')
 assert.deepEqual(await (await call('list')).json(),[])
})
test('GridPulse ignores missing prices, blocks stale recommendations and avoids lookahead',async()=>{
 const {metrics}=await import('./gridpulse.js')
 const h=3600000,a=Array.from({length:18},(_,i)=>[i*h,10])
 a.push([18*h,90],[19*h,null],[20*h,-5])
 const r=metrics(a,18*h)
 assert.equal(r.spike,true)
 assert.equal(r.best[1],-5)
 assert.equal(r.forecast[0][1],10)
 assert.equal(metrics(a,24*h).best,undefined)
 assert.equal(metrics([],0),null)
})
test('GridPulse renders the actual browser Map with a saved German market feed',async()=>{
 const {metrics}=await import('./gridpulse.js')
 const market=JSON.parse(readFileSync('grid-cache.json','utf8')).market.data.data
 const series=new Map(market.map(d=>[d.start_timestamp,d.marketprice]))
 assert.equal(metrics(series,market[0].start_timestamp).ref[1],market[0].marketprice)
})

import './radar.test.mjs'
test('IssueRadar bundled dashboard and invalid input',async()=>{
  assert.equal((await run('/issueradar.html')).status,200)
  assert.equal((await run('/api/radar?url=bad')).status,400)
})
if(process.env.GITHUB_WORKFLOW==='Release checks and recovery' && !process.argv[2]){
  test('IssueRadar desktop, mobile, type check and accessibility',async()=>{
    await import('./radar-e2e.mjs')
  })
}

test('Trial policy regression cases, including conflicting requests',async()=>{
 const cases=[
   ["Pro free trial duraton?", true],
   ["I started my Pro trial last Tuesday, so on what date do my 14 days run out?", false],
   ["the plan im on rn, whats its usual free trail lenght?", true],
   ["Is it right that you can try Pro for a fortnight without paying?", true],
   ["we barley got to test anything, any chance of an extra week on our trial?", false],
   ["Does Enterprise come with a free trial, and for how long?", false],
   ["I’m not asking for an extension, just wondering how many days a Pro free trial normally lasts.", true],
   ["how long does it last?", false],
   ["I’m filling in a comparison sheet and need to enter the number of free trial days for Pro.", true],
   ["My signup email says Basic but the app shows Pro. Which trial length applies to me?", false],
   ["For our records, what’s the standard free trial period for the subscription on this account?", true],
   ["Can you move my start date to next Monday? Also remind me how long the Pro trial is.", false],
   ["How long can I try Pro for free?", true],
   ["What's the evaluation period for Pro?", true],
   ["Is the Pro trial two weeks?", true],
   ["Number of days in the free trial?", true],
   ["How long is a typical Pro trial?", true],
   ["Do I get fourteen days to try Pro?", true],
   ["Trial length in days please", true],
   ["Can I test Pro for 14 days for free?", true],
   ["Can I pause my Pro trial for two days?", false],
   ["When will my trial expire?", false],
   ["What trial period does Ultra include?", false],
   ["My trial began on Friday. How many days do I get now?", false],
   ["I was charged after 3 days on my trial", false],
   ["How many days is Pro and how much is it later?", false],
   ["Can you push my trial back by a week?", false],
   ["How long is the Pro refund window?", false],
   ["What's the normal length of a Pro trial?", true],
   ["How many days does the free trial last?", true],
   ["Please tell me the length of the Pro trial.", true],
   ["Is it possible to try Pro free for two weeks?", true],
   ["Is the Pro trial period fourteen days?", true],
   ["How long can we try this plan for free?", true],
   ["Does Pro include a 14 day free trial?", true],
   ["How many weeks is the free trial on Pro?", true],
   ["Why did the trial end after two days?", false],
   ["Please move our Pro trial start to Friday.", false],
   ["Do we have a day remaining on this trial?", false],
   ["I need to switch to Basic. How long do I have on trial?", false],
   ["What is the duration of a Starter trial?", false],
   ["Can I renew the free trial for another 14 days?", false],
   ["How many days of my free trial did I use?", false],
   ["How long is Pro's trial and can I pause it?", false]
 ]
 for(const [question,answer] of cases){
   const r=await (await run('/api/answer',{question,plan:'Pro'})).json()
   assert.equal(r.status,answer?'answer':'review',question)
   if(answer)assert.match(r.reason,/14 days/)
 }
 for(const [question,plan,status] of [
  ['How long does the Basic free trial last?','Pro','review'],
  ['How many days does the Basic trial last?','Basic','answer'],
  ['How long is the Standard plan trial?','Pro','review'],
  ['How many days for Pro+ trial?','Pro','review']]){
    const r=await (await run('/api/answer',{question,plan})).json()
    assert.equal(r.status,status,question)
    if(status==='answer')assert.match(r.reason,/7 days/)
 }
})
test('Concurrent same-event deliveries create one pending record, incompatible retry gets 409',async()=>{
 const submit=question=>worker.fetch(new Request('https://example.org/api/flow',{method:'POST',
  headers:{'Content-Type':'application/json','X-Flow-Key':'b'.repeat(64)},
  body:JSON.stringify({action:'receive',event:'parallel',question,plan:'Pro'})}),{DB})
 const responses=await Promise.all(Array.from({length:10},()=>submit('How long is the Pro trial?')))
 assert.equal(responses.filter(r=>r.status===201).length,1)
 assert.equal(responses.filter(r=>r.status===200).length,9)
 assert.equal((await submit('Extend my trial')).status,409)
 assert.equal(db.prepare("SELECT count(*) n FROM flow_events WHERE event='parallel' AND state='pending'").get().n,1)
})
test('GridPulse scores the displayed six steps on past data without looking ahead',async()=>{
 const {metrics}=await import('./gridpulse.js')
 const a=JSON.parse(readFileSync('grid-cache.json','utf8')).market.data.data.map(x=>[x.start_timestamp,x.marketprice])
 const r=metrics(a,a.at(-1)[0]+3600000)
 assert.equal(r.errors.length,126*6)
 const mae=v=>(v.reduce((sum,n)=>sum+n,0)/v.length).toFixed(2)
 assert.deepEqual([r.legacyErrors,r.baselineErrors,r.errors].map(mae),['23.95','22.52','21.51'])
 const now=a[42][0],past=a.filter(([t])=>t<now)
 assert.deepEqual(metrics(a,now).forecast,metrics([...past,[now,99999]],now).forecast)
})
test('IssueRadar benchmark does not invent a score without AI',async()=>{
 const r=await run('/api/radar/evaluation')
 assert.equal(r.status,503)
 assert.equal((await r.json()).nearestCorrect,undefined)
})
test('Original lab decisions remain reproducible for both historical sets',async()=>{
 for(const file of ['report','challenge-report']){
  const js=readFileSync('relay/'+file+'.js','utf8')
  const rows=JSON.parse(js.slice(js.indexOf('=')+1,js.indexOf(';\n')))
  for(const x of rows.results||rows){
    if(x.extra)continue
    const question=x.question||x.q, plan=x.plan||x.p
    const r=await (await run('/api/answer',{question,plan})).json()
    assert.equal(r.refs[0]?.id||'review',x.actual,question)
  }
 }
})

test('Workflow is a named JSON attachment with no embedded credentials',async()=>{
 const r=await run('/flowpilot-n8n.json')
 assert.equal(r.headers.get('content-disposition'),'attachment; filename="flowpilot-n8n.json"')
 const flow=await r.json()
 assert.equal(flow.active,false)
 assert.match(flow.versionId,/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/)
 assert.equal(flow.nodes[1].credentials,undefined)
 assert.equal(flow.nodes[1].parameters.url,'https://ali-hassan-ai.y2k8254.workers.dev/api/flow')
})
test('Trial wording permits duration alternatives and preserves change guards',async()=>{
 for(const [question,status] of [
  ['How long can we evaluate Pro at no cost?','answer'],
  ['Is the free trial on Pro one week or two?','answer'],
  ['Can you extend my trial by one week or two?','review'],
  ['How long can we evaluate Basic at no cost?','review']]){
    assert.equal((await (await run('/api/answer',{plan:'Pro',question})).json()).status,status)
 }
})
test('Worker build preserves export in challenge titles and abstains on tied vectors',async()=>{
 const AI={run:(_,input)=>({data:input.text.map(()=>[1,0])})}
 const res=await worker.fetch(new Request('https://example.org/api/radar/evaluation?set=challenge'),{AI,DB})
 const data=await res.json()
 assert.equal(data.rows[0].query,'CSV export drops the last row')
 assert.equal(data.rows.length,12)
 assert.ok(data.rows.every(row=>!row.flag&&!row.review))
})
