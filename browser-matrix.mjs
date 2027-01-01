import {firefox, webkit} from 'playwright'
import {serve} from './local-server.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const server=serve(8181)
const origin='http://127.0.0.1:8181/'
try {
 for(const engine of [firefox,webkit]){
  const browser=await engine.launch()
  try {
   for(const width of [375,1280]){
    const page=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    for(const path of ['issueradar.html','flowpilot.html','gridpulse.html','intelligence.html','lab.html?helios','lab.html?ink']){
      const response=await page.goto(origin+path)
      assert.equal(response.status(),200)
      await page.locator('h1').first().waitFor({state:'visible',timeout:7000})
      await page.evaluate(()=>document.fonts.ready)
      const failures=await page.evaluate(()=>({
        overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+1,
        broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)
      }))
      console.log(engine.name(),width,path,failures,errors)
      if(failures.overflow||failures.broken.length||errors.length)process.exitCode=1
      if(path==='flowpilot.html'){
        await page.locator('summary').filter({hasText:'Connect an n8n workflow'}).click()
        const [download]=await Promise.all([page.waitForEvent('download',{timeout:10000}),page.locator('a[download][href="flowpilot-n8n.json"]').click()])
        assert.equal(download.suggestedFilename(),'flowpilot-n8n.json')
        assert.deepEqual(await readFile(await download.path()),await readFile('flowpilot-n8n.json'))
      }
    }
    await page.close()
   }
  }finally{await browser.close()}
 }
}finally{server.close()}
