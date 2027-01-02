// Run on a disposable Linux Docker runner after building ../worker.
// Never connects to the public queue. The request points only at the local Worker.
import {randomBytes} from 'node:crypto'
import {spawn} from 'node:child_process'
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
import {serve} from './local-server.mjs'
const folder=mkdtempSync(tmpdir()+'/flowpilot-native-')
const key=randomBytes(32).toString('hex'), encryptionKey=randomBytes(32).toString('hex'), id='flowpilotQa00001', credentialId='flowpilotQaCred1'
mkdirSync(folder+'/db')
const flow=JSON.parse(readFileSync('flowpilot-n8n.json','utf8'))
assert.equal(flow.nodes[1].parameters.url,'https://ali-hassan-ai.y2k8254.workers.dev/api/flow')
flow.id=id
flow.nodes[1].parameters.url='http://127.0.0.1:8196/api/flow'
flow.nodes[1].credentials={httpHeaderAuth:{id:credentialId,name:'FlowPilot QA'}}
writeFileSync(folder+'/workflow.json',JSON.stringify(flow))
writeFileSync(folder+'/credentials.json',JSON.stringify([{id:credentialId,name:'FlowPilot QA',type:'httpHeaderAuth',data:{name:'X-Flow-Key',value:key}}]))
const worker=serve(8195)
const attempts=[]
const proxy=createServer(async(req,res)=>{
 try{
  let body='';for await(const chunk of req)body+=chunk
  assert.equal(req.headers['x-flow-key'],key)
  assert.equal(req.url,'/api/flow')
  assert.equal(req.method,'POST')
  const parsed=JSON.parse(body);assert.equal(parsed.action,'receive');assert.equal(parsed.plan,'Pro')
  attempts.push(parsed.event)
  if(attempts.length===1){res.writeHead(503,{'Content-Type':'application/json'});res.end('{"error":"simulated outage"}');return}
  const out=await fetch('http://127.0.0.1:8195/api/flow',{method:'POST',headers:{'Content-Type':'application/json','X-Flow-Key':key},body})
  res.writeHead(out.status,{'Content-Type':'application/json'});res.end(await out.text())
 }catch{res.writeHead(500);res.end()}
}).listen(8196,'127.0.0.1')
const docker=(...args)=>new Promise((resolve,reject)=>{
 const p=spawn('docker',args,{stdio:'inherit'})
 p.on('error',reject);p.on('exit',code=>code===0?resolve():reject(Error('Docker exit '+code)))
})
const image='docker.n8n.io/n8nio/n8n:2.22.4'
const run=(...args)=>docker('run','--rm','--network','host','--user',process.getuid()+':'+process.getgid(),
 '-v',folder+':/qa','-v',folder+'/db:/home/node/.n8n','-e','HOME=/home/node','-e','N8N_USER_FOLDER=/home/node','-e','N8N_ENCRYPTION_KEY='+encryptionKey,'-e','N8N_DIAGNOSTICS_ENABLED=false','-e','N8N_VERSION_NOTIFICATIONS_ENABLED=false','-e','N8N_PERSONALIZATION_ENABLED=false','-e','N8N_BLOCK_ENV_ACCESS_IN_NODE=true',image,...args)
try{
 await run('import:credentials','--input=/qa/credentials.json')
 await run('import:workflow','--input=/qa/workflow.json')
 await run('execute','--id='+id)
 assert.equal(attempts.length,2)
 assert.equal(attempts[0],attempts[1])
 const r=await fetch('http://127.0.0.1:8195/api/flow',{method:'POST',headers:{'Content-Type':'application/json','X-Flow-Key':key},body:JSON.stringify({action:'list'})})
 const rows=await r.json()
 assert.equal(rows.length,1);assert.equal(rows[0].state,'pending');assert.match(rows[0].draft,/14 days/)
 console.log('Native n8n import, credential, retry and pending-queue checks passed')
}finally{
 proxy.close();worker.close();rmSync(folder,{recursive:true,force:true})
}
