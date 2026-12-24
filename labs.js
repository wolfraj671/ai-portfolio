const projects=[
 ['FactoryMind','Classification',factory,'This k-nearest neighbours model uses 12 invented examples. A 10 °C difference weighs as much as 2 mm/s. It abstains when even the closest distance exceeds 2. Votes are not probabilities. This illustrates classification only and cannot predict equipment failures.'],
 ['GroundTruth','Evaluation',ground,'This deterministic baseline checks structured numbers exactly. An omitted policy value stays unknown. It assumes the fields and units have already been extracted correctly. It cannot interpret free text or evaluate a whole answer.'],
 ['Atlas','Retrieval',atlas,'Each distinct matching word earns one point plus the natural log of 7 divided by (1 + the number of notes containing it). Rare words count more. Ties follow source order. Try “shaking” to see how exact matching misses synonyms. This is the retrieval stage only.']
]
const modal=document.querySelector('dialog'),lab=document.querySelector('#lab')
function route(){
 const project=projects.find(p=>'#'+p[0].toLowerCase()===location.hash)
 if(!project){modal.close();return}
 const [name,category,run,method]=project
 document.querySelector('#name').textContent=name
 document.querySelector('#type').textContent=category+' / Browser demo'
 document.querySelector('#method').textContent=method
 document.querySelector('#src').href=name.toLowerCase()+'.js'
 document.querySelector('#gitSource').href='https://github.com/wolfraj671/ai-portfolio/blob/main/'+name.toLowerCase()+'.js'
 modal.querySelector(':scope > details').open=false
 run(lab);modal.showModal();modal.scrollTop=0
}
function exitLab(){modal.close();history.replaceState(null,'','#basics');document.querySelector('#basics').scrollIntoView()}
document.querySelector('#close').onclick=exitLab
modal.oncancel=e=>{e.preventDefault();exitLab()}
window.onhashchange=route;route()
