// A transcript is evidence, never a confirmed appointment.
function intake({transcript, date, time, zone, confirmed, unsure}) {
  const raw = transcript.trim()
  const pending = {raw, callback: null}
  if (unsure) return {...pending, action:'Human review', reason:'Caller is unsure. Keep the original words.'}
  if (!raw) return {...pending, action:'Ask again', reason:'The transcript is empty.'}
  const dt = new Date(date+'T00:00:00Z')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(+dt) ||
      dt.toISOString().slice(0,10)!==date)
    return {...pending, action:'Ask again', reason:'Which calendar date?'}
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
    return {...pending, action:'Ask again', reason:'What exact time?'}
  if (!/^[+-](0\d|1[0-3]):[0-5]\d$|^[+-]14:00$/.test(zone) || zone==='-00:00')
    return {...pending, action:'Ask again', reason:'What is the UTC offset on that date?'}
  const callback = date+'T'+time+zone
  if (!confirmed) return {...pending, action:'Confirm', reason:'Read back '+callback+' to the caller.'}
  return {raw, callback, action:'Ready for handoff', reason:'Simulated record only. No call is scheduled.'}
}
if (typeof module !== 'undefined') module.exports = intake
if (typeof document !== 'undefined') {
  const panel = document.querySelector('#intake')
  function refresh(e) {
    const f = panel.elements
    if(e && e.target!==f.confirmed) f.confirmed.checked=false
    const result=intake({...Object.fromEntries(new FormData(panel)),confirmed:f.confirmed.checked})
    panel.querySelector('output').textContent=result.action+' · '+result.reason+'\n'+JSON.stringify({callback:result.callback})
  }
  panel.oninput=refresh
  panel.onsubmit=e=>e.preventDefault()
  refresh()
}
