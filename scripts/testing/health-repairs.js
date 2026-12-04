import {assert} from './in-game.js';
export async function waitHealth(read,label){for(let i=0;i<1800;i++){const value=read();if(value)return value;await new Promise(resolve=>setTimeout(resolve,40));}throw Error('Timed out: '+label);}
export async function reviewHealthFix(reference,{action,replacement,cancel=false,onRendered=async()=>{}}={}){
 const {HealthRepairApp}=await import('../ui/health-repair-app.js');const health=game.modules.get('morelord-core').api.health;
 let applied=false;const app=new HealthRepairApp(reference,await health.prepare(reference),{onApplied:()=>{applied=true;},onClose:()=>{}});await app.render({force:true});
 try{
   if(action){const field=app.element.querySelector('[name="repairAction"]');field.value=action;field.dispatchEvent(new Event('change',{bubbles:true}));await waitHealth(()=>app.element.querySelector('.ml-callout')?.textContent.includes(app.review.choices.find(choice=>choice.id===action).effect),'action render');}
   if(replacement){const field=await waitHealth(()=>app.element.querySelector('[name="replacement"]'),'replacement field');field.value=replacement;field.dispatchEvent(new Event('change',{bubbles:true}));}
   await onRendered(app,'health-repair');app.element.querySelector('[data-action="confirm"]').click();
   const dialog=await waitHealth(()=>[...foundry.applications.instances.values()].find(window=>window.rendered&&window.options.window?.title==='Confirm Fix'),'confirmation');
   await waitHealth(()=>dialog.element.querySelector('[data-action="yes"], [data-action="no"]'),'confirmation render');
   assert(dialog.element.textContent.includes(app.review.recordLabel),'Confirmation names the exact record.');assert(dialog.element.textContent.includes(app.review.warning),'Confirmation describes retained data and shared effects.');
   dialog.element.querySelector(`[data-action="${cancel?'no':'yes'}"]`).click();
   await waitHealth(()=>cancel?!app.busy:applied&&!app.rendered,'repair completion');assert(applied!==cancel,'Only confirmed repairs apply.');
 }finally{for(const dialog of foundry.applications.instances.values())if(dialog.options.window?.title==='Confirm Fix')await dialog.close();await app.close();}
}
