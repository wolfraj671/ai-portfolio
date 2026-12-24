function ground(lab){
 const fields=['Trial length (days)','User limit (seats)','Storage (GB)'],policy=[14,5,null]
 lab.innerHTML='<p>Fictional policy · The trial lasts 14 days and includes up to 5 seats. Storage is unspecified.</p><p>Edit the numbers in a sample support answer and compare each claim with the policy.</p>'+fields.map((f,i)=>'<label>'+f+'<input type="number" min="0" step="1" value="'+[30,5,10][i]+'"></label>').join('')+'<output aria-live="polite"></output>'
 function check(){
 const lines=Array.from(lab.querySelectorAll('input'),(el,i)=>{
 const number=el.valueAsNumber
 const result=!Number.isSafeInteger(number)||number<0?'Enter a nonnegative whole number':policy[i]===null?'No evidence':number===policy[i]?'Supported':'Contradicted · expected '+policy[i]
 return fields[i]+' — '+result
 })
 lab.querySelector('output').innerHTML=lines.join('<br>')
 }
 lab.oninput=check;check()
}
