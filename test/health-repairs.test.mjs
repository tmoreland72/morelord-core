import test from 'node:test';
import assert from 'node:assert/strict';
import {createHealthRepairs,requireMissingReference} from '../scripts/services/health-repairs.js';
test('repair dispatch authenticates GMs and delegates only to the owning module',async()=>{
 let handler,applied=0;const api={prepareRepair:()=>({choices:[]}),applyRepair:()=>{applied++;return true;}};
 const saved=globalThis.game;globalThis.game={user:{id:'gm',isGM:true},users:new Map([['gm',{isGM:true}],['player',{isGM:false}]]),modules:new Map([['morelord-marketplace',{active:true,api:{integrationHealth:api}}]])};
 const socket={createChannel:()=>({on:(_type,fn)=>{handler=fn;},executeAsUser:(_type,data)=>handler(data,{senderUserId:'gm'})})};
 try{const repairs=createHealthRepairs(socket);await assert.rejects(handler({},{senderUserId:'player'}),/Only GMs/);await assert.rejects(repairs.apply({moduleId:'morelord-compendium'}),/outside/);assert.equal(await repairs.apply({moduleId:'morelord-marketplace',target:{kind:'shop-token'},expected:'{}',action:'unlink'}),true);assert.equal(applied,1);}finally{globalThis.game=saved;}
});
test('repair revalidation refuses restored, restricted, or uncheckable assets',async()=>{
 const game={user:{isGM:true},packs:new Map(),modules:new Map([['morelord-core',{api:{sources:{isUuidAllowed:()=>true}}}]])};
 await assert.rejects(requireMissingReference('Actor.restored',{game,resolveUuid:async()=>({})}),/available again/);
 await assert.rejects(requireMissingReference('Actor.unknown',{game,resolveUuid:async()=>{throw Error('Network unavailable');}}),/Network unavailable/);
 game.modules.get('morelord-core').api.sources.isUuidAllowed=()=>false;await assert.rejects(requireMissingReference('Actor.disabled',{game}),/disabled/);
 await requireMissingReference('Compendium.missing.pack.Item.entry',{game,resolveUuid:()=>{throw Error('Missing pack was loaded');}});
});


test('queued or ignored repair dispatch is never reported as applied',async()=>{
 const previous=globalThis.game;globalThis.game={user:{id:'gm',isGM:true},modules:new Map([['morelord-marketplace',{active:true,api:{integrationHealth:{}}}]])};
 try{for(const response of [undefined,{queued:true}]){const repairs=createHealthRepairs({createChannel:()=>({on(){},executeAsUser:async(_type,_data,id)=>{assert.equal(id,'gm');return response;}})});await assert.rejects(repairs.apply({moduleId:'morelord-marketplace'}),/not acknowledged/);}}finally{globalThis.game=previous;}
});
