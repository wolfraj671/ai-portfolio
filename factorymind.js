// Synthetic reference readings. The third field is the example label.
function factory(lab){
 const samples=[[48,1,0],[52,2,0],[57,1,0],[61,2,0],[65,3,0],[70,2,0],[77,4,1],[84,3,1],[80,6,1],[66,7,1],[59,8,1],[90,8,1]]
 lab.innerHTML='<p>Classify a simulated motor using its three nearest neighbours. Try raising vibration without changing temperature.</p><label>Temperature <b></b><input type="range" min="30" max="120" value="60"></label><label>Vibration <b></b><input type="range" min="0" max="12" value="2"></label><output aria-live="polite"></output><small>Nearest reference readings</small><div></div>'
 function predict(){
 const [t,v]=Array.from(lab.querySelectorAll('input'),el=>+el.value)
 const values=lab.querySelectorAll('b')
 values[0].textContent=t+' °C';values[1].textContent=v+' mm/s'
 // A difference of 10 degrees weighs as much as 2 mm/s.
 const nearest=samples.map(([x,y,label])=>({x,y,label,d:Math.hypot((t-x)/10,(v-y)/2)})).sort((a,b)=>a.d-b.d).slice(0,3)
 const votes=nearest.filter(n=>n.label).length
 const verdict=nearest[0].d>2?'Outside reference coverage':votes>=2?'Anomaly':'Normal'
 lab.querySelector('output').textContent=verdict+' · '+votes+' of 3 neighbours flagged'
 lab.querySelector('div').innerHTML=nearest.map(n=>n.x+' °C · '+n.y+' mm/s · '+(n.label?'Anomaly':'Normal')+' · distance '+n.d.toFixed(2)).join('<br>')
 }
 lab.oninput=predict;predict()
}
