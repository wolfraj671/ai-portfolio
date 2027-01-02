// Existing release job runs this suite on Chrome. Use a disposable dependency directory.
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {serve} from './local-server.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(tmpdir()+'/radar-')
const require=createRequire(dir+'/entry.js')
const server=serve(8194)
let browser
try{
 execFileSync('npm',['install','--prefix',dir,'--ignore-scripts','--no-save','playwright-core@1.51.1','axe-core@4.10.3','typescript@5.8.3'])
 execFileSync(dir+'/node_modules/.bin/tsc',['--strict','--module','es2022','--target','es2022','--noEmit','radar.ts'],{stdio:'inherit'})
 const playwright=require('playwright-core')
 // Chrome is preinstalled on the release runner. Add two free Linux engines.
 if(process.env.GITHUB_ACTIONS==='true'){
   execFileSync('node',[dir+'/node_modules/playwright-core/cli.js','install','--with-deps','firefox','webkit'],{stdio:'inherit'})
 }
 for(const engine of (process.env.GITHUB_ACTIONS==='true'?['chromium','firefox','webkit']:['chromium'])){
 browser=await playwright[engine].launch(engine==='chromium'?{channel:'chrome'}:{})
 for(const width of [375,1280]){
  const page=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto('http://127.0.0.1:8194/')
  assert.equal(await page.locator('.launches h3,.cards h3').count(),6)
  await page.locator('a[href="issueradar.html"]').first().click()
  const input=page.locator('#repo')
  // Browser fixtures are isolated to the test process.
  await page.route('**/api/radar?*',route=>{
   const url=new URL(route.request().url()).searchParams.get('url')
   const issue={title:'Test report',url:'https://github.com/test/demo/issues/1',number:1,labels:['bug'],comments:1,body:'<script>untrusted</script>'}
   return route.fulfill({json:{repo:'test/demo',language:'TS',retrieved:new Date().toISOString(),stars:0,count:1,historical:0,passages:0,warnings:[],rows:[{issue,score:1}]}})
  })
  await input.fill('https://github.com/test/demo')
  await page.locator('#run').click()
  await page.locator('article summary').click({timeout:5000})
  assert.equal(await page.locator('article script').count(),0)
  assert.ok(await page.getByText('Request a minimal',{exact:false}).isVisible())
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const issues=await page.evaluate(async()=> (await axe.run()).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>[v.id,v.nodes.map(n=>n.target)]))
  assert.deepEqual(issues,[])
  assert.deepEqual(errors,[])
  console.log('IssueRadar Playwright passed',engine,width)
  for(const path of ['flowpilot.html','gridpulse.html','intelligence.html','lab.html?helios','lab.html?ink','cv.html','de.html','studies.html']){
    await page.goto('http://127.0.0.1:8194/'+path,{waitUntil:'domcontentloaded'})
    assert.ok(await page.locator('h1').isVisible(),engine+' '+path+' heading')
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),engine+' '+path+' overflow')
  }
  console.log('Cross-browser page smoke checks passed',engine,width)
  await page.close()
 }
 await browser.close();browser=undefined
 }
}finally{await browser?.close();server.close();rmSync(dir,{recursive:true,force:true})}

const {collect}=await import('./radar.mjs')
const sample=await collect('pallets/flask')
assert.ok(Number.isInteger(sample.stars)&&sample.stars>0)
assert.ok(sample.open.every(x=>Number.isInteger(x.number)&&x.url.startsWith('https://github.com/pallets/flask/issues/')))
console.log('Live GitHub REST',sample.retrieved,sample.repo,sample.open.length,sample.closed.length,sample.docs.length)

if(process.env.GITHUB_ACTIONS==='true')await import('./native-n8n-test.mjs')
