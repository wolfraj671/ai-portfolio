// The release builder injects the same engine, training export and policy data used by the browser.
const relay = createEngine(KB, docs, router)
const json = (body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
async function count(db,key){
  await db.prepare('INSERT INTO relay_counts(metric,total) VALUES (?,1) ON CONFLICT(metric) DO UPDATE SET total=total+1').bind(key).run()
}
async function api(request,env,route){
  if(route==='/api/health') {
    const probe=relay.run('How long is the free trial on Pro?','Pro')
    return json({model:'relay-tfidf-logistic',topics:router.classes.length,probe:probe.reason,source:probe.refs[0]?.id})
  }
  if(route==='/api/stats' && request.method==='GET'){
    const rows=await env.DB.prepare('SELECT metric,total FROM relay_counts').all()
    return json(Object.fromEntries(rows.results.map(r=>[r.metric,r.total])))
  }
  if(!['/api/answer','/api/feedback'].includes(route))return json({error:'Not found'},404)
  if(request.method!=='POST')return json({error:'POST required'},405)
  if(request.headers.get('Origin') && request.headers.get('Origin')!==new URL(request.url).origin)return json({error:'Same origin required'},403)
  if(request.headers.get('Content-Type')?.split(';')[0]!=='application/json')return json({error:'Expected JSON'},415)
  const length=Number(request.headers.get('Content-Length')??-1)
  if(length>4096)return json({error:'Body too large'},413)
  let body
  try{
    if(!request.body)throw Error()
    const reader=request.body.getReader(), decoder=new TextDecoder()
    let text='',bytes=0
    while(true){
      const {done,value}=await reader.read()
      if(done)break
      bytes+=value.length
      if(bytes>4096){await reader.cancel();return json({error:'Body too large'},413)}
      text+=decoder.decode(value,{stream:true})
    }
    body=JSON.parse(text+decoder.decode())
    if(!body || typeof body!=='object')throw Error()
  }catch{return json({error:'Invalid JSON'},400)}
  if(route==='/api/feedback'){
    if(!['helpful','unclear','wrong'].includes(body.vote))return json({error:'Unknown rating'},422)
    await count(env.DB,body.vote)
    return json({saved:true})
  }
  if(typeof body.question!=='string'||!body.question.trim()||body.question.length>300||
    !['Basic','Pro'].includes(body.plan))return json({error:'Choose Basic or Pro and provide a question of 1–300 characters.'},422)
  const {status,reason,refs,intent}=relay.run(body.question,body.plan)
  let counted=true
  try{await count(env.DB,status)}catch{counted=false}
  return json({status,reason,refs,topic:intent[0].topic,counted})
}
export default {
  async fetch(request,env){
    const path=new URL(request.url).pathname
    if(path.startsWith('/api/')){
      try{return await api(request,env,path)}catch{return json({error:'Service temporarily unavailable'},503)}
    }
    if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
    if(path==='/relay')return Response.redirect(new URL('/relay/',request.url),308)
    const key=path.endsWith('/')?path+'index.html':path.includes('.')?path:path+'.html'
    if(!Object.hasOwn(assets,key))return new Response('Page not found',{status:404})
    const [mime,encoded]=assets[key]
    const headers={'Content-Type':mime,'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Cache-Control':mime.startsWith('image/')?'public,max-age=3600':'no-cache'}
    if(/\.(zip|pdf)$/.test(key))headers['Content-Disposition']='attachment; filename="'+key.split('/').pop()+'"'
    return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),{headers})
  }
}
