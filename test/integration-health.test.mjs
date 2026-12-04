import test from 'node:test';
import assert from 'node:assert/strict';
import {scanIntegrationHealth} from '../scripts/services/integration-health.js';
import {inspectReferences} from '../scripts/services/reference-inspection.js';
function fixture(){
 const noop=()=>true,api={ui:{setDisabled:noop,numberControl:noop,createCollapsibleSection:noop},sources:{getAllowedPacks:noop,getAllowedPack:noop,isSourceAllowed:noop,isUuidAllowed:noop},socket:{createChannel:noop,ready:true}};
 const modules=new Map([['morelord-core',{id:'morelord-core',title:'Core',version:'0.9.7',active:true,api}],['morelord-journeys',{id:'morelord-journeys',title:'Journeys',version:'1.0.0',active:true,api:{open:noop},relationships:{requires:[{id:'morelord-core',type:'module',compatibility:{minimum:'0.9.4'}}]}}],['morelord-compendium',{id:'morelord-compendium',title:'Personal',active:true,api:{}}],['morelord-campaign-manager',{id:'morelord-campaign-manager',title:'Inactive product',active:true,api:{}}]]);
 const settings=new Map([['reference',{namespace:'morelord-journeys',key:'expedition',scope:'world'}],['secret',{namespace:'morelord-journeys',key:'token',scope:'world'}]]);
 return {user:{isGM:true},modules,packs:[],settings:{settings,get:(_module,key)=>{if(key==='token')throw Error('Secret must not be read');return {target:'Actor.missing'};}}};
}
test('health checks are read-only and exclude personal Compendium and Campaign Manager',async()=>{
 const game=fixture(),before=JSON.stringify([...game.modules]);const result=await scanIntegrationHealth({game,resolveUuid:async()=>null});
 assert.ok(result.findings.some(f=>f.title==='Unavailable document reference'));assert.ok(!result.findings.some(f=>['Personal','Inactive product'].includes(f.group)));assert.equal(JSON.stringify([...game.modules]),before);
});
test('missing dependencies and runtime APIs produce repair guidance',async()=>{
 const game=fixture();game.modules.get('morelord-core').version='0.1.0';game.modules.get('morelord-journeys').api=null;
 const result=await scanIntegrationHealth({game,resolveUuid:async()=>({})});assert.ok(result.findings.some(f=>f.title==='Module API unavailable'));assert.ok(result.findings.some(f=>f.detail.includes('outside')));assert.ok(result.findings.every(f=>f.remedy));
});
test('source-restricted references are not loaded or classified as missing',async()=>{
 const game=fixture();game.modules.get('morelord-core').api.sources.isUuidAllowed=()=>false;
 const result=await scanIntegrationHealth({game,resolveUuid:()=>{throw Error('Disallowed reference loaded');}});assert.ok(result.findings.some(f=>f.title==='Reference excluded by Configure Sources'));assert.ok(!result.findings.some(f=>f.title==='Unavailable document reference'));
});
test('inspection handles embedded links, assets, cycles, and limits without evaluating code',()=>{
 const data={img:'modules/example/icon.webp',html:'@UUID[Compendium.book.pack.Item.id]{Entry} <a data-uuid="Actor.actor">',script:'throw Error("never run")'};data.self=data;
 const result=inspectReferences(data);assert.deepEqual(result.references.map(r=>r.uuid),['Compendium.book.pack.Item.id','Actor.actor']);assert.equal(inspectReferences({actorIds:['Abcdefgh12345678']}).references[0].uuid,'Actor.Abcdefgh12345678');assert.equal(result.assets.length,1);assert.equal(result.truncated,false);assert.equal(inspectReferences(data,{maxNodes:1}).truncated,true);
});
test('only GMs can scan integration health',async()=>{await assert.rejects(scanIntegrationHealth({game:{user:{isGM:false}}}),/Only GMs/);});


test('dependency versions accept the v prefix used by socketlib',async()=>{
 const game=fixture();game.modules.set('socketlib',{id:'socketlib',active:true,version:'v1.1.4'});game.modules.get('morelord-core').relationships={requires:[{id:'socketlib',type:'module',compatibility:{minimum:'1.1.3'}}]};
 const result=await scanIntegrationHealth({game,resolveUuid:async()=>({})});assert.ok(!result.findings.some(f=>f.title==='Required integration: socketlib'));
});


test('reference inspection covers rich-text embeds and inline media and bounds nesting',()=>{
 const result=inspectReferences({content:'@Embed[JournalEntry.entry.JournalEntryPage.page inline] <img src="modules/test/icon.webp"><audio src="modules/test/sound.ogg">'});
 assert.equal(result.references[0].uuid,'JournalEntry.entry.JournalEntryPage.page');assert.deepEqual(result.assets.map(a=>a.url),['modules/test/icon.webp','modules/test/sound.ogg']);
 assert.equal(inspectReferences({nested:{deeper:{value:'Actor.example'}}},{maxDepth:1}).truncated,true);
});


test('missing configured packs are errors even when the source filter rejects unknown packs',async()=>{
 const game=fixture();game.settings.get=()=>({sourceIds:['missing.pack']});game.modules.get('morelord-core').api.sources.isUuidAllowed=()=>false;
 const result=await scanIntegrationHealth({game,resolveUuid:()=>{throw Error('Missing pack loaded');}});assert.ok(result.findings.some(f=>f.title==='Missing referenced pack'));assert.ok(!result.findings.some(f=>f.title==='Reference excluded by Configure Sources'));
});


test('record context suppresses harmless references, combines aliases, and offers fixes only for verified absence',async()=>{
 const game=fixture(),module=game.modules.get('morelord-journeys');
 game.settings.get=()=>({actorId:'MissingActor1234',actorUuid:'Actor.MissingActor1234',ignore:'Actor.harmless',unknown:'Actor.unknown',excluded:'Actor.excluded'});
 module.api.integrationHealth={describeReference:({path,uuid})=>path==='ignore'?{ignore:true}:{recordLabel:'Named fixture',dedupeKey:uuid,repair:{kind:'fixture',uuid},openAction:{label:'Open Fixture',target:{kind:'fixture'}}}};
 game.modules.get('morelord-core').api.sources.isUuidAllowed=uuid=>uuid!=='Actor.excluded';
 const result=await scanIntegrationHealth({game,resolveUuid:async uuid=>{if(uuid==='Actor.unknown')throw Error('Access failure');return null;}});
 const broken=result.findings.filter(f=>f.technicalDetails?.some(value=>value.endsWith('Actor.MissingActor1234')));assert.equal(broken.length,1);assert.equal(broken[0].technicalDetails.length,2);assert.equal(broken[0].repair.moduleId,module.id);assert.equal(broken[0].openAction.label,'Open Fixture');
 assert.ok(!result.findings.some(f=>f.technicalDetails?.some(value=>value.includes('harmless'))));
 const unverified=result.findings.find(f=>f.technicalDetails?.some(value=>value.includes('unknown')));assert.equal(unverified.repair,undefined);assert.match(unverified.title,/could not be checked/);
 const excluded=result.findings.find(f=>f.technicalDetails?.some(value=>value.includes('excluded')));assert.equal(excluded.repair,undefined);assert.equal(excluded.severity,'info');
});
