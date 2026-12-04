import {assert} from './in-game.js';
export async function verifyIntegrationHealth({onRendered=async()=>{}}={}){
 assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
 const core=game.modules.get('morelord-core').api;
 const wait=async(read,label)=>{for(let i=0;i<1800;i++){if(read())return;await new Promise(resolve=>setTimeout(resolve,40));}throw Error('Timed out: '+label);};

 let health;
 try{
   assert(game.settings.menus.get('morelord-core.integrationHealth')?.restricted,'Health menu is GM-only.');
   health=await core.health.open();await wait(()=>health.started&&!health.busy,'integration health scan');
   assert(health.summary.includes('active Morelord modules checked'),'The live integration scan completed.');
   assert(!health.findings.some(f=>f.title==='Required integration: socketlib'),'Installed socketlib v-prefixed versions are accepted.');
   assert(health.findings.every(f=>f.group!=='Graypes Compendium'),'Unrelated modules are not part of the product inventory.');
   await captureFindingsReport(health,'integration-health',onRendered);
   assert(!health.element.querySelector('[data-action="export"]').disabled,'Completed reports can be exported.');
   const originalObjectUrl=URL.createObjectURL;let blob;
   const stopDownload=event=>{if(event.target?.download==='inspection-report.json')event.preventDefault();};
   document.addEventListener('click',stopDownload,true);
   try{URL.createObjectURL=value=>{blob=value;return originalObjectUrl(value);};health.element.querySelector('[data-action="export"]').click();}
   finally{URL.createObjectURL=originalObjectUrl;document.removeEventListener('click',stopDownload,true);}
   assert(blob,'Export Report invokes the native local file helper.');
   const exported=JSON.parse(await blob.text());assert(exported.title==='Integration Health'&&Array.isArray(exported.findings),'Export contains the completed findings.');
   const select=health.element.querySelector('[name="findingFilter"]');select.value='issues';select.dispatchEvent(new Event('change',{bubbles:true}));await wait(()=>health.filter==='issues','filter selection');
   await health.close();health=null;
 }finally{await health?.close();}
}

export const captureFindingsReport=async(app,label,onRendered=async()=>{})=>{for(const theme of ['dark','light'])for(const width of [900,560]){app.element.classList.remove('theme-dark','theme-light');app.element.classList.add('themed','theme-'+theme);app.element.style.colorScheme=theme;app.setPosition({width,left:20,top:20});await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));assert(app.element.scrollWidth<=app.element.clientWidth+2,'Report fits the window.');const footer=app.element.querySelector('.ml-form-footer');assert(footer&&getComputedStyle(footer).backgroundColor!=='rgba(0, 0, 0, 0)','Report footer is opaque.');await onRendered(app,`${label}-${theme}-${width}`);}};
