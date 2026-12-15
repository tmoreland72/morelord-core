import assert from 'node:assert/strict';
import test from 'node:test';
import { getWorldActorIndex, isWorldActorSourceAllowed } from '../scripts/services/world-actor-sources.js';

test('world actor catalog respects original pack and adventure-book source restrictions without importing', () => {
  const previous=globalThis.game;
  let enabled=true;
  const adventure={collection:'drakkenheim-core.adventures',documentName:'Adventure',metadata:{packageName:'drakkenheim-core',label:'Adventure'}};
  const actor=(id,book,type='npc',origin=null)=>({_id:id,name:id,type,uuid:`Actor.${id}`,system:{source:{book}},_stats:{compendiumSource:origin},toObject(){return {_id:id,name:id,type,system:this.system};}});
  const imported=actor('ranger','Dungeons of Drakkenheim');
  imported.system.attributes={ac:{value:16},hp:{max:45}};
  imported.system.skills={ste:{mod:5}};
  const linked=actor('linked','Other Book','npc','Compendium.drakkenheim-core.adventures.Adventure.first.Actor.linked');
  const blank=actor('custom','');
  globalThis.game={system:{id:'dnd5e'},packs:{[Symbol.iterator]:()=>[adventure].values(),get:id=>id===adventure.collection?adventure:null},modules:new Map([['drakkenheim-core',{title:'Dungeons of Drakkenheim',flags:{dnd5e:{sourceBooks:{DoD:'Dungeons of Drakkenheim'}}}}]]),settings:{get:()=>({[adventure.collection]:enabled})},actors:[imported,linked,blank,actor('pc','', 'character')],i18n:{localize:value=>value}};
  try {
    assert.equal(isWorldActorSourceAllowed(imported),true);
    assert.deepEqual(getWorldActorIndex().map(row=>row.uuid),['Actor.ranger','Actor.linked','Actor.custom']);
    assert.equal(getWorldActorIndex()[0].system.attributes.ac.value,16);
    assert.equal(getWorldActorIndex()[0].system.skills.ste.mod,5);
    enabled=false;
    assert.equal(isWorldActorSourceAllowed(imported),false);
    assert.equal(isWorldActorSourceAllowed(linked),false);
    assert.deepEqual(getWorldActorIndex().map(row=>row.uuid),['Actor.custom']);
  }finally{globalThis.game=previous;}
});
