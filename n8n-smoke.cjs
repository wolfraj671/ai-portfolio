// Run only inside a disposable, offline n8n container. Writes test inputs to /tmp.
const fs=require('node:fs')
const http=require('node:http')
const assert=require('node:assert/strict')
const workflow=JSON.parse(fs.readFileSync('/test/flowpilot-n8n.json'))
const send=workflow.nodes.find(n=>n.type==='n8n-nodes-base.httpRequest')
assert.equal(send.parameters.url,'https://ali-hassan-ai.y2k8254.workers.dev/api/flow')
send.parameters.url='http://127.0.0.1:8089/api/flow'
const id='localTestKey0001'
send.credentials={httpHeaderAuth:{id,name:'Local test'}}
workflow.id='localSmokeFlow01'
fs.writeFileSync('/tmp/flow.json',JSON.stringify([workflow]))
fs.writeFileSync('/tmp/header.json',JSON.stringify([{id,name:'Local test',type:'httpHeaderAuth',data:{name:'X-Flow-Key',value:'fixture-only'}}]))
const server=http.createServer(async(req,res)=>{
 assert.equal(req.method,'POST')
 assert.equal(req.url,'/api/flow')
 assert.equal(req.headers['x-flow-key'],'fixture-only')
 let raw=''
 for await(const part of req)raw+=part
 const body=JSON.parse(raw)
 assert.ok(body.event)
 assert.deepEqual({...body,event:'id'},{action:'receive',event:'id',plan:'Pro',question:'How long is the trial on Pro?'})
 res.writeHead(201,{'Content-Type':'application/json'})
 res.end(JSON.stringify({event:body.event,state:'pending'}))
 fs.writeFileSync('/tmp/delivered','yes')
 server.close()
})
server.listen(8089,'127.0.0.1',()=>fs.writeFileSync('/tmp/ready','yes'))
