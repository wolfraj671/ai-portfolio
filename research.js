const $=id=>document.getElementById(id),report=$('report')
function write(s,t='p'){return node(t,s,report)}
async function run(){
 const q=$('query').value.trim(),docs=$('docs').value.split('\n').map(d=>d.trim()).filter(Boolean)
 report.replaceChildren();$('save').disabled=true
 if(!q||!docs.length||docs.length>12)return write('Enter a question and 1–12 nonempty sources.')
 const controls=[$('run'),$('query'),$('docs')]
 controls.forEach(c=>c.disabled=true)
 try{
 write(q,'h3')
 let ai=await availableLM(),terms=q
 $('engine').textContent=ai?'Local language model · planning':'Local retrieval · rule-based checks'
 if(ai)try{
 const plan=await roleLM('Planner. Return only up to five English search words relevant to this question, separated by spaces.',q)
 terms+=' '+tokens(plan).slice(0,5).join(' ')
 }catch{ai=false;$('engine').textContent='Local retrieval · model unavailable'}
 write('Search terms','small');write(tokens(terms).join(' · '))
 const hits=rankDocs(terms,docs).slice(0,5).map(r=>({id:r.i+1,text:docs[r.i],terms:r.terms}))
 if(!hits.length){$('engine').textContent='No matching sources';return write('No direct matches. Try words that appear in the excerpts.')}
 write('Review','small')
 const clashes=compareUnits(hits)
 if(!clashes.length)write('No conflicting amounts detected across sources for the units checked. Agreement remains unverified.')
 for(const [unit,values] of clashes)write('Check '+unit+' values before relying on them. '+values.map(([n,i])=>'['+i+'] '+n).join(' vs '))
 if(ai)try{
 $('engine').textContent='Local model · drafting'
 const draft=await roleLM('Researcher. Give a brief English answer using only the excerpts. Cite [id] after each claim. State conflicting evidence.',{q,hits})
 write('AI draft','small');write(draft)
 $('engine').textContent='Local model · reviewing'
 const review=await roleLM('Reviewer. Check each draft claim against the excerpts. In two English sentences identify gaps or inconsistencies.',{q,hits,draft})
 write('AI review','small');write(review)
 $('engine').textContent='Planner, researcher and reviewer completed locally.'
 }catch{$('engine').textContent='Model run incomplete. Check the original excerpts.'}
 write('Ranked evidence','small')
 hits.forEach(h=>{write('['+h.id+'] '+h.text);write('Matched '+h.terms.join(', '),'small')})
 $('save').disabled=false
 }finally{controls.forEach(c=>c.disabled=false)}
}
$('run').onclick=run
$('save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([report.innerText],{type:'text/plain'}));a.download='Atlas-report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
for(const id of ['query','docs'])$(id).oninput=()=>{$('save').disabled=true;report.textContent='Build a new brief to check your edits.'}
write('Try the sample','h3');write('The help center and launch email disagree. Build a brief to see the conflicting numbers and their sources.')
