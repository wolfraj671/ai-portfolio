import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const db = new DatabaseSync(':memory:')
db.exec(readFileSync('0000_totals.sql','utf8'))
const DB = {prepare(sql){
  const stmt=db.prepare(sql)
  return {bind:key=>({run:()=>stmt.run(key)}),all:()=>({results:stmt.all()})}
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
