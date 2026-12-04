import {MORELORD_MODULE_CATALOG} from '../ui/morelord-modules.js';
import {inspectReferences} from './reference-inspection.js';
const secret=/token|credential|password|secret|entitlement|telemetry|installation/i;
const newer=(a,b)=>{const aa=String(a).trim().replace(/^v/i,'').split(/[.+-]/).map(Number),bb=String(b).trim().replace(/^v/i,'').split(/[.+-]/).map(Number);for(let i=0;i<Math.max(aa.length,bb.length);i++){if((aa[i]||0)!==(bb[i]||0))return (aa[i]||0)>(bb[i]||0);}return false;};
export async function scanIntegrationHealth({game=globalThis.game,resolveUuid=globalThis.fromUuid,signal,onProgress=()=>{}}={}){
 if(!game?.user?.isGM)throw Error('Only GMs can inspect integration health.');
 const findings=[],cache=new Map(),referenceFindings=new Map();let checked=0,references=0;
 const add=(group,severity,title,detail,remedy)=>findings.push({group,severity,title,detail,remedy});
 const modules=MORELORD_MODULE_CATALOG.map(entry=>game.modules.get(entry.id)).filter(module=>module?.active);
 const core=game.modules.get('morelord-core')?.api;
 const coreGroup=game.modules.get('morelord-core')?.title??'Morelord Core';
 const contracts=['ui.setDisabled','ui.numberControl','ui.createCollapsibleSection','sources.getAllowedPacks','sources.getAllowedPack','sources.isSourceAllowed','sources.isUuidAllowed','socket.createChannel'];
 for(const path of contracts)if(typeof path.split('.').reduce((value,key)=>value?.[key],core)!=='function')add(coreGroup,'error','Required Core API unavailable',path,'Update Morelord Core and reload Foundry.');
 if(core?.socket?.ready!==true)add(coreGroup,'error','Core socket is not ready','Module-to-module requests may be unavailable.','Verify socketlib is active, reload Foundry, and inspect startup errors.');
 for(const module of modules){
   if(signal?.aborted)throw new Error('Scan cancelled.');checked++;onProgress(`Checking ${module.title}…`);
   const group=module.title??module.id;let issues=findings.filter(f=>f.group===group&&f.severity!=='info').length;
   for(const [kind,label] of [['requires','Required'],['recommends','Optional']])for(const dependency of module.relationships?.[kind]??[]){
     if(dependency.type&&dependency.type!=='module')continue;
     const installed=game.modules.get(dependency.id),severity=kind==='requires'?'error':'info';
     const incompatible=installed?.active&&((dependency.compatibility?.minimum&&newer(dependency.compatibility.minimum,installed.version))||(dependency.compatibility?.maximum&&newer(installed.version,dependency.compatibility.maximum)));
     if(!installed?.active||incompatible){if(kind==='requires')issues++;
       add(group,severity,`${label} integration: ${installed?.title??dependency.id}`,incompatible?`Installed version ${installed.version} is outside the supported range.`:installed?'Installed but inactive.':'Not installed.',kind==='requires'?'Review Manage Modules and install or enable a supported dependency.':'Enable a supported optional module only if you want this integration.');
     }
   }
   if(!module.api||!Object.keys(module.api).length){issues++;add(group,'error','Module API unavailable','The active module has not published its runtime API.','Reload Foundry and check startup errors or update this module.');}
   for(const pack of game.packs??[]){if(pack.metadata?.packageName!==module.id&&!pack.collection?.startsWith(module.id+'.'))continue;
     if(core?.sources?.isSourceAllowed&&!core.sources.isSourceAllowed(pack))add(group,'info','Pack excluded by Configure Sources',pack.metadata?.label??pack.collection,'Review D&D5e Configure Sources if this pack should be available. The scanner does not enable sources.');
   }
   for(const setting of game.settings.settings.values()){
     if(setting.namespace!==module.id||setting.scope!=='world'||secret.test(setting.key))continue;
     let data;try{data=game.settings.get(module.id,setting.key);}catch{issues++;add(group,'warning','Setting could not be read',setting.key,'Check this module’s settings and reload before scanning again.');continue;}
     const inspection=inspectReferences(data);
     if(inspection.truncated){issues++;add(group,'warning','Reference scan incomplete',`Setting ${setting.key} exceeded the inspection limit.`,'Review this setting separately; this report does not claim all its references were checked.');}
     for(const {uuid:originalUuid,path} of inspection.references){
       if(signal?.aborted)throw new Error('Scan cancelled.');
       let context={};try{context=await module.api?.integrationHealth?.describeReference?.({settingKey:setting.key,data,path,uuid:originalUuid})??{};}catch{issues++;add(group,'warning','Reference context unavailable',setting.name??setting.key,'Update this module and scan again.');}
       if(context.ignore)continue;references++;
       const uuid=context.lookupUuid??originalUuid;
       const packId=uuid.startsWith('Compendium.')?uuid.split('.').slice(1,3).join('.'):null;
       const recordFinding=(severity,title,remedy,{verifiedMissing=false,excluded=false}={})=>{
         const key=`${module.id}:${setting.key}:${context.dedupeKey??(packId??uuid)}:${excluded?'excluded':'unavailable'}`;
         const technical=`${setting.key}.${path}: ${originalUuid}`;
         if(referenceFindings.has(key)){const previous=referenceFindings.get(key);if(!previous.technicalDetails.includes(technical))previous.technicalDetails.push(technical);return;}
         const effectiveSeverity=excluded?'info':context.severity??(severity==='error'?'warning':severity);
         const finding={group,severity:effectiveSeverity,title:excluded?title:verifiedMissing?context.missingTitle??title:`${context.recordLabel??'Stored reference'}: could not be checked`,
           detail:excluded?`${context.recordLabel??(setting.name??setting.key)} uses a source excluded by Configure Sources.`:!verifiedMissing?'The reference could not be verified. No cleanup is offered; resolve access or loading errors and scan again.':context.detail??`A stored reference in ${setting.name??setting.key} is unavailable.`,
           remedy:context.remedy??remedy,technicalDetails:[technical]};
         if(context.openAction)finding.openAction={moduleId:module.id,...context.openAction};
         if(verifiedMissing&&context.repair)finding.repair={moduleId:module.id,target:context.repair};
         findings.push(finding);referenceFindings.set(key,finding);if(finding.severity!=='info')issues++;
       };
       if(packId&&!game.packs.get?.(packId)){recordFinding('error','Missing referenced pack','Restore the content module or review this record before changing it.',{verifiedMissing:true});continue;}
       if(core?.sources?.isUuidAllowed&&!core.sources.isUuidAllowed(uuid)){recordFinding('info','Reference excluded by Configure Sources','Review Configure Sources; no cleanup is required merely because a source is disabled.',{excluded:true});continue;}
       if(!cache.has(uuid)){try{cache.set(uuid,packId&&uuid.split('.').length===3?true:Boolean(await resolveUuid(uuid)));}catch{cache.set(uuid,null);}}
       if(cache.get(uuid)!==true)recordFinding(cache.get(uuid)===null?'warning':'error',cache.get(uuid)===null?'Reference could not be checked':'Unavailable document reference','Restore the source document or review this record before changing it.',{verifiedMissing:cache.get(uuid)===false});
     }

   }
   if(!issues)add(group,'info','Integration checks passed',`Version ${module.version}. No active integration problems were found.`,'No action required. Optional integrations and excluded sources are listed separately.');
 }
 return {findings,summary:`${checked} active Morelord modules checked; ${references} stored references inspected. Only active Morelord Tools are included.`};
}
