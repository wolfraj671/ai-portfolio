const output = document.getElementById('counts')
fetch('/api/stats',{signal:AbortSignal.timeout(6000)}).then(r=>{
  if(!r.ok)throw Error()
  return r.json()
}).then(({answer=0,review=0,helpful=0,unclear=0,wrong=0})=>{
  output.textContent=(answer+review)+' hosted decisions · '+review+' referrals · '+helpful+' helpful · '+unclear+' unclear · '+wrong+' incorrect'
}).catch(()=>{output.textContent='Counters are available on the live site when the database is online.'})
