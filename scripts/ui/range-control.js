const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const initialized=new WeakSet();
export function percentageSliderHTML({name,id=`${name}-percentage`,value=0,label=name}){
  const number=Number(value),percentage=Math.max(0,Math.min(100,Number.isFinite(number)?Math.round(number):0));
  return `<div class="ml-range-control"><input type="range" name="${escape(name)}" id="${escape(id)}" min="0" max="100" step="1" value="${percentage}" aria-label="${escape(label)}" aria-valuetext="${percentage}%"><output for="${escape(id)}">${percentage}%</output></div>`;
}
export function activateRangeControls(root){
  for(const control of root?.querySelectorAll?.('.ml-range-control')??[]){
    const input=control.querySelector('input[type="range"]'),output=control.querySelector('output');if(!input||!output||initialized.has(input))continue;
    initialized.add(input);const update=()=>{output.textContent=`${input.value}%`;input.setAttribute('aria-valuetext',output.textContent);};
    input.addEventListener('input',update);input.addEventListener('change',update);update();
  }
}
