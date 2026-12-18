document.querySelectorAll('.unc-fields').forEach(form=>{
 const search=form.querySelector('input[type=search]')
 if(!search)return
 const checks=Array.from(form.querySelectorAll('.unc-choices input'))
 const show=(input,required)=>{input.closest('label').hidden=!required;input.required=required}
 function update(){
   const selected=checks.filter(x=>x.checked)
   form.querySelector('output').textContent=selected.map(x=>x.closest('label').textContent.trim()).join(' · ')
   show(form.elements.other,selected.some(x=>x.value==='35'))
   show(form.elements.organization,['Company','Agency'].includes(form.elements.entity.value))
 }
 search.addEventListener('input',()=>checks.forEach(x=>{x.closest('label').hidden=!x.closest('label').textContent.toLowerCase().includes(search.value.toLowerCase())}))
 search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();checks.find(x=>!x.closest('label').hidden)?.focus()}})
 form.addEventListener('change',update)
 update()
})
