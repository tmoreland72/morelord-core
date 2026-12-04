import {MORELORD_MODULE_CATALOG} from '../ui/morelord-modules.js';
const ids=new Set(MORELORD_MODULE_CATALOG.map(module=>module.id));
function provider(moduleId,game=globalThis.game){
 if(!game?.user?.isGM)throw Error('Only GMs can repair integration references.');
 if(!ids.has(moduleId))throw Error('This module is outside Integration Health.');
 const module=game.modules.get(moduleId);if(!module?.active||!module.api?.integrationHealth)throw Error('Update the affected module and scan again.');
 return module.api.integrationHealth;
}
export async function requireMissingReference(uuid,{game=globalThis.game,resolveUuid=globalThis.fromUuid}={}){
 if(!game.user?.isGM)throw Error('Only GMs can repair references.');
 if(typeof uuid!=='string'||!/^(?:Actor|Scene|RollTable|Compendium)\./.test(uuid))throw Error('Invalid repair reference.');
 if(uuid.startsWith('Compendium.')&&!game.packs.get(uuid.split('.').slice(1,3).join('.')))return;
 const sources=game.modules.get('morelord-core')?.api?.sources;
 if(sources?.isUuidAllowed&&!sources.isUuidAllowed(uuid))throw Error('This source is disabled, rather than verified missing. Review Configure Sources.');
 if(await resolveUuid(uuid))throw Error('This reference is available again. No changes were made; scan again.');
}
export function createHealthRepairs(socket){
 const channel=socket.createChannel('morelord-core-health-repairs');
 channel.on('apply',async(payload,execution)=>{
   if(!game.user?.isGM||!game.users.get(execution.senderUserId)?.isGM)throw Error('Only GMs can confirm repairs.');
   if(!payload?.target||typeof payload.expected!=='string'||typeof payload.action!=='string')throw Error('Invalid repair review.');
   const api=provider(payload.moduleId);if(typeof api.applyRepair!=='function')throw Error('This finding requires manual review.');return {applied:true,result:await api.applyRepair(payload)};
 },{serialize:'morelord-core.health-repairs'});
 return Object.freeze({
   prepare:async reference=>{const api=provider(reference.moduleId);if(typeof api.prepareRepair!=='function')throw Error('This finding needs manual review.');const review=await api.prepareRepair(reference.target);if(review.referenceUuid)await requireMissingReference(review.referenceUuid);return review;},
   apply:async payload=>{provider(payload.moduleId);const response=await channel.executeAsUser('apply',payload,game.user.id);if(response?.applied!==true)throw Error('The repair was not acknowledged. Reload this GM client and scan again.');return response.result;},
   openFinding:reference=>{const api=provider(reference.moduleId);if(typeof api.open!=='function')throw Error('Open this module to review the finding.');return api.open(reference.target);},
   requireMissing:requireMissingReference
 });
}
