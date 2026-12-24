const filters=document.querySelectorAll('.filter button')
document.getElementById('baseline').textContent=challenge.filter(row=>row.baseline===row.expected).length
function show(group){
 filters.forEach((b,i)=>b.setAttribute('aria-pressed',String(group===i)))
 const target=document.getElementById('rows');target.replaceChildren()
 challenge.forEach((item,i)=>{
 const previous=initial[i].actual
 if(group===0&&item.actual===previous||group===1&&item.actual===item.expected)return
 const d=document.createElement('details'),s=document.createElement('summary')
 s.textContent=item.q
 const badge=document.createElement('b')
 badge.textContent=item.p+' · '+previous+' → '+item.actual
 if(item.actual!==item.expected)badge.className='miss'
 s.append(badge)
 const desc=document.createElement('p')
 desc.textContent='Expected '+item.expected+'. Filtered search returned '+item.baseline+'. '+(item.extra||'')
 const link=document.createElement('a');link.href='relay/?case='+i;link.textContent='Replay in Relay'
 d.append(s,desc,link);target.append(d)
 })
}
filters.forEach((b,i)=>b.onclick=()=>show(i));show(0)
