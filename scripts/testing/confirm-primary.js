import {assert} from './in-game.js';
import {confirm} from '../ui/confirm-dialog.js';
export async function verifyConfirmPrimary({onRendered=async()=>{}}={}) {
 assert(game.world.id==='dev1','Dev1 required.');
 for(const danger of [true,false]){
  const result=confirm({title:danger?'End Journey':'Confirm',content:'<p>UI regression fixture. No world data changes.</p>',danger});
  let dialog;
  try{
   for(let i=0;i<200;i++){dialog=[...foundry.applications.instances.values()].find(a=>a.element?.classList.contains('ml-confirm-dialog')&&a.rendered);if(dialog)break;await new Promise(r=>setTimeout(r,25));}
   assert(dialog,'Core confirmation rendered.');await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const yes=dialog.element.querySelector('[data-action="yes"]'),no=dialog.element.querySelector('[data-action="no"]');
   const probe=document.createElement('button');probe.className='ml-button';probe.dataset.tone='accent';probe.textContent='Primary';dialog.element.querySelector('.window-content').append(probe);
   const expected=getComputedStyle(probe).backgroundColor;probe.remove();
   assert(getComputedStyle(yes).backgroundColor===expected,'Yes matches Core primary accent background.');
   assert(Math.abs(yes.getBoundingClientRect().width-no.getBoundingClientRect().width)<2,'Confirm buttons retain equal widths.');
   await onRendered(dialog,`core-confirm-${danger?'danger':'normal'}`);
   no.click();assert(await result===false,'No still cancels.');
  }finally{await dialog?.close();}
 }
}
