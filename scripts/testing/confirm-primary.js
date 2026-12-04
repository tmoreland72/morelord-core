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


/** Reproduces a height-constrained repair confirmation; never changes world data. */
export async function verifyConfirmLayout({onRendered=async()=>{}}={}){
 assert(game.world.id==='dev1','Dev1 required.');
 const repair='<p><strong>Shop “Acolyte”</strong></p><p>Remove 1 broken token association from this shop.</p><p>The shop profile, inventory, Actor, and remaining token associations are preserved.</p>';
 for(const theme of ['dark','light'])for(const constrained of [false,true]){
  const result=confirm({title:'Confirm Fix',danger:true,yesLabel:'Confirm Fix',noLabel:'Cancel',content:repair});let app;
  try{
   for(let i=0;i<200;i++){app=[...foundry.applications.instances.values()].find(a=>a.rendered&&a.options.window?.title==='Confirm Fix');if(app)break;await new Promise(r=>setTimeout(r,25));}
   assert(app,'Repair confirmation rendered.');app.element.classList.remove('theme-dark','theme-light');app.element.classList.add('themed','theme-'+theme);app.element.style.colorScheme=theme;
   app.setPosition({width:constrained?340:400,left:20,top:20});if(constrained)app.element.style.maxHeight='260px';
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const outer=app.element.getBoundingClientRect(),footer=app.element.querySelector('.form-footer'),body=app.element.querySelector('.dialog-content'),buttons=[...footer.querySelectorAll('button')];
   for(const button of buttons){const rect=button.getBoundingClientRect();assert(rect.bottom<=outer.bottom-1&&rect.top>=outer.top,'Both confirmation buttons fit fully inside the dialog.');assert(rect.right<=outer.right&&rect.left>=outer.left,'Confirmation buttons fit the window width.');}
   assert(Math.abs(buttons[0].getBoundingClientRect().width-buttons[1].getBoundingClientRect().width)<2,'Footer buttons retain equal widths.');
   assert(getComputedStyle(footer).backgroundColor!=='rgba(0, 0, 0, 0)','Footer stays opaque.');
   if(constrained){assert(body.scrollHeight>body.clientHeight&&getComputedStyle(body).overflowY==='auto','Height-constrained text scrolls independently of the footer.');const footerTop=footer.getBoundingClientRect().top;body.scrollTop=body.scrollHeight;assert(body.scrollTop>0,'The preservation warning can be scrolled into view.');assert(Math.abs(footer.getBoundingClientRect().top-footerTop)<1,'Scrolling the text does not move the footer.');}
   await onRendered(app,`confirm-layout-${theme}-${constrained?'constrained':'normal'}`);
   app.element.querySelector('[data-action="no"]').click();assert(await result===false,'Cancel remains the safe result.');
  }finally{await app?.close();await result;}
 }
}
