import {createServer} from 'node:http'
import worker from '../worker/index.js'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
const db=new DatabaseSync(':memory:')
for(const file of ['0000_totals.sql','0001_inbox.sql'])db.exec(readFileSync(file,'utf8'))
const DB={prepare(sql){
  const stmt=db.prepare(sql)
  function bind(...args){return {bind,run(){return {meta:stmt.run(...args)}},first:()=>stmt.get(...args),all:()=>({results:stmt.all(...args)})}}
  return bind()
}}
// Optional local Ollama. Only fixed models, no browser-supplied upstream address.
const AI={async run(model,input){
 const host=process.env.OLLAMA_HOST
 if(!host)throw Error('Local models disabled')
 const endpoint=input.text?'/api/embed':'/api/chat'
 const body=input.text?{model:'all-minilm',input:input.text}:{...input,model:'qwen2.5:3b',stream:false}
 const r=await fetch(host+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!r.ok)throw Error('Local model error')
 const out=await r.json()
 return input.text?{data:out.embeddings}:{tool_calls:out.message.tool_calls,response:out.message.content}
}}
export function serve(port=8181,host='127.0.0.1'){
 return createServer(async(req,res)=>{
  try{
   let body=''
   for await(const part of req){body+=part;if(body.length>100000)throw Error()}
   const result=await worker.fetch(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:body||undefined}),{AI,DB})
   res.writeHead(result.status,Object.fromEntries(result.headers))
   res.end(Buffer.from(await result.arrayBuffer()))
  }catch{res.writeHead(500);res.end()}
 }).listen(port,host)
}
if(process.argv[1]?.endsWith('local-server.mjs'))serve(8181,process.env.BIND||'127.0.0.1')
