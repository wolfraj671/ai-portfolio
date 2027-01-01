const hour=3600000,mean=a=>a.reduce((s,n)=>s+n,0)/a.length
function metrics(series,now){
 const sorted=[...new Map(Array.from(series).filter(([t,p])=>Number.isFinite(t)&&Number.isFinite(p))).entries()].sort((a,b)=>a[0]-b[0])
 if(!sorted.length)return null
 const current=sorted.find(([t])=>t<=now&&now<t+hour)
 const previous=sorted.filter(([t])=>t+hour<=now)
 const ref=current||previous.at(-1)||sorted[0]
 const future=current?sorted.filter(([t])=>t>now&&t<=now+24*hour):[]
 const best=future.sort((a,b)=>a[1]-b[1])[0]
 const history=previous.filter(([t])=>t<ref[0]).slice(-48).map(x=>x[1])
 const avg=mean(history),sd=Math.sqrt(mean(history.map(x=>(x-avg)**2)))
 const spike=history.length>=12&&Math.abs(ref[1]-avg)>2*sd
 // Forecast six hours beyond the reference, using only earlier completed hours.
 const values=new Map(previous)
 const origin=current?.[0]??ref[0]
 const forecast=[],errors=[],baselineErrors=[],legacyErrors=[]
 function predict(t){
   const last=values.get(t-hour)
   const past=[3,2,1].map(n=>values.get(t-n*hour))
   if(!past.every(Number.isFinite))return []
   const lastDay=values.get(t-24*hour)
   // Blend a previous-day shape with the most recent level. Never fill gaps in observations.
   const out=[]
   for(let i=1;i<=7;i++){
     past.push(mean(past.slice(-3)))
     if(i===1)continue
     const target=t+(i-1)*hour
     const daily=values.get(target-24*hour)
     const estimate=Number.isFinite(daily)&&Number.isFinite(lastDay)?(daily+last)/2:last
     out.push([target,estimate,last,past.at(-1)])
   }
   return out
 }
 for(const [t,p] of predict(origin))forecast.push([t,p])
 for(const [t] of previous){
   const predictions=predict(t)
   if(predictions.length!==6||predictions.some(([k])=>!values.has(k)))continue
   for(const [k,p,base,old] of predictions){
     errors.push(Math.abs(p-values.get(k)))
     baselineErrors.push(Math.abs(base-values.get(k)))
     legacyErrors.push(Math.abs(old-values.get(k)))
   }
 }
 return {sorted,current,ref,best,spike,forecast,errors,baselineErrors,legacyErrors,history}

}
if(typeof module!=='undefined')module.exports={metrics}
if(typeof document!=='undefined'){
 const el=id=>document.getElementById(id),set=(id,s)=>el(id).textContent=s
 const fmt=t=>new Date(t).toLocaleString('en-GB',{timeZone:'Europe/Berlin',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZoneName:'short'})
 const point=([t,p])=>fmt(t)+' · €'+p.toFixed(2)
 const towns=['Berlin','Hamburg','Cologne','Munich','Frankfurt']
 let city=0,weather=[],series=new Map(),power=0
 function select(i){
 city=i;set('town',towns[i])
 const w=weather[i]?.current
 set('weather',w?(Date.now()-w.time*1000>2*hour?'Delayed · ':'')+fmt(w.time*1000)+' · '+w.temperature_2m+' °C · wind '+w.wind_speed_10m+' km/h':'Feed unavailable')
 Array.from(el('cities').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 el('map').querySelectorAll('circle').forEach((c,j)=>c.setAttribute('fill',j===i?'#86f9dc':'#af9bff'))
 }
 ;[[226,92],[150,57],[86,148],[198,242],[127,174]].forEach(([x,y],i)=>{
 const b=document.createElement('button');b.textContent=towns[i];b.onclick=()=>select(i);el('cities').append(b)
 const c=document.createElementNS('http://www.w3.org/2000/svg','circle')
 c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',7);c.onclick=b.onclick;el('map').append(c)
 })
 function render(){
 select(city)
 const m=metrics(series,Date.now())
 if(!m){set('price','Prices unavailable');return}
 const {ref,current,best,sorted,forecast,errors,baselineErrors,history,spike}=m
 set('price','€'+ref[1].toFixed(2)+' / MWh')
 set('asof',(current?'Current hour':'Archive · no current price')+' · '+fmt(ref[0])+' · '+sorted.length+' hours')
 set('advice',best?'Lowest upcoming published price within 24h · '+point(best)+' / MWh.':'No scheduling suggestion until current and future prices are available.')
 set('rows',sorted.map(point).join('\n'))
 const a=sorted.slice(-48),values=a.map(x=>x[1]),min=Math.min(...values),range=Math.max(...values)-min||1
 const plot=el('plot');plot.replaceChildren()
 a.forEach(([,p],i)=>{
 const bar=document.createElementNS('http://www.w3.org/2000/svg','rect'),h=4+128*(p-min)/range
 for(const [k,v] of Object.entries({x:i*460/a.length,y:144-h,width:440/a.length,height:h,rx:2,fill:p===min?'#85ffcf':'#aa9ffc'}))bar.setAttribute(k,v)
 plot.append(bar)
 })
 plot.setAttribute('aria-label','Last '+a.length+' published hourly prices from €'+min.toFixed(2)+' to €'+Math.max(...values).toFixed(2)+' per MWh. Lowest in mint.')
 set('forecast',forecast.length?(!current||forecast[0][0]!==ref[0]+hour?'Historical baseline':'Model baseline')+' · €/MWh\n'+forecast.map(point).join('\n')+(errors.length?'\nSix-hour outlook MAE · €'+mean(errors).toFixed(2)+' / MWh vs €'+mean(baselineErrors).toFixed(2)+' / MWh holding the last price · '+errors.length/6+' overlapping windows':''):'Insufficient adjacent hours.')
 set('anomaly',history.length<12?'Insufficient anomaly history':(spike?'Unusual price':'Within two standard deviations')+' · compared with '+history.length+' prior observations.')
 }
 function apply(g){
 for(const [i,w] of (g.weather?.data||[]).entries())if(w.current?.time>=(weather[i]?.current.time||0))weather[i]=w
 for(const d of g.market?.data.data||[])if(Number.isFinite(d.marketprice)&&d.end_timestamp-d.start_timestamp===hour)series.set(d.start_timestamp,d.marketprice)
 const p=g.price?.data
 if(p)for(let i=0;i<p.price.length;i++){
 const t=p.unix_seconds[i]*1000
 if(Number.isFinite(p.price[i])&&((p.unix_seconds[i+1]-p.unix_seconds[i]===3600)||(!p.unix_seconds[i+1]&&p.unix_seconds[i]-p.unix_seconds[i-1]===3600)))series.set(t,p.price[i])
 }
 const gen=g.power?.data
 if(gen){
 const types=gen.production_types.filter(x=>/^Wind (onshore|offshore)$|^Solar$/i.test(x.name))
 if(types.length===3)for(const [i,s] of gen.unix_seconds.entries()){
 const mw=types.map(x=>x.data[i])
 if(s*1000>power&&s*1000<=Date.now()&&mw.every(Number.isFinite)){
 power=s*1000;set('power',(Date.now()-power>4*hour?'Delayed · ':'')+fmt(power)+' · '+(mw.reduce((s,x)=>s+x,0)/1000).toFixed(2)+' GW · Energy-Charts')
 }}
 }
 if(g.smard)for(const [t,mwh] of g.smard.data)if(t>power&&t+hour<=Date.now()&&Number.isFinite(mwh)){
 power=t;set('power',(Date.now()-power>4*hour?'Delayed · ':'')+fmt(t)+' · '+(mwh/1000).toFixed(2)+' GWh over one hour · SMARD')
 }
 render()
 }
 async function refresh(){
 el('refresh').disabled=true;set('state','Checking feeds…')
 const jobs=['grid-cache.json','/api/energy/snapshot','/api/energy/market','/api/energy/power','https://raw.githubusercontent.com/wolfraj671/ai-portfolio/grid-data/grid.json']
 const results=await Promise.allSettled(jobs.map(async url=>{
 const r=await fetch(url,{signal:AbortSignal.timeout(12500),cache:'no-store'})
 if(!r.ok)throw Error()
 const data=await r.json()
 apply(url.endsWith('market')?{market:{data}}:url.endsWith('power')?{power:{data}}:data)
 }))
 if(!power)set('power','Generation feed unavailable. No estimate substituted.')
 set('state',results.slice(1).some(x=>x.status==='fulfilled')?'Feeds checked · see observation times':'Offline · saved observations only')
 el('refresh').disabled=false
 }
 refresh()
}
