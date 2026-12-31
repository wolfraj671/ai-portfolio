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
