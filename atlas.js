function atlas(lab){
 const notes=[
 'Motor vibration and temperature can be combined to classify an unusual reading.',
 'Scaling temperature and vibration changes the distance between motor readings.',
 'A search index can downweight common terms and reward rare matches.',
 'Evidence retrieval finds candidate passages. A match alone cannot verify a claim.',
 'A classifier can abstain if a sample is far from the reference data.',
 'Evaluation uses held-out examples to measure how often a prediction matches a label.']
 const words=text=>new Set((text.toLowerCase().match(/[a-z]+/g)||[]).filter(w=>w.length>2&&!['the','and','can','how','from','are','for','what'].includes(w)))
 const index=notes.map(words)
 lab.innerHTML='<p>Retrieve up to three passages from six short notes. Try “motor vibration”, then “motor vibration scaling”.</p><label>Search notes<input type="search" maxlength="160" value="motor vibration scaling"></label><output aria-live="polite"></output><details><summary>Read all six notes</summary>'+notes.map(n=>'<p>'+n+'</p>').join('')+'</details>'
 function rank(){
 const query=words(lab.querySelector('input').value)
 const results=index.map((doc,i)=>{
 const hits=[...query].filter(w=>doc.has(w))
 const score=hits.reduce((sum,w)=>sum+Math.log((1+notes.length)/(1+index.filter(d=>d.has(w)).length))+1,0)
 return {hits,score,i}
 }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,3)
 lab.querySelector('output').innerHTML=results.map(r=>'<small>Note '+(r.i+1)+' · score '+r.score.toFixed(2)+'</small><br>'+notes[r.i]+'<br>Matched '+r.hits.join(', ')).join('<hr>')||'No matching terms. Try “evidence” or “classifier”.'
 }
 lab.oninput=rank;rank()
}
