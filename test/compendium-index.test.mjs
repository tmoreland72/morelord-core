import test from 'node:test';
import assert from 'node:assert/strict';
import {getCompendiumIndex} from '../scripts/services/compendium-index.js';
test('index expansion detaches frozen native data without changing its source',async()=>{
 const source=Object.freeze({type:'enchant'}),entry={_id:'item',system:{activities:{a:source}}};
 const pack={index:new Map([['item',entry]]),getIndex:async function(){this.index.get('item').system.activities.a.appliedEffects=[];return this.index;}};
 const index=await getCompendiumIndex(pack,['system.activities']);
 assert.deepEqual(index.get('item').system.activities.a.appliedEffects,[]);assert.equal(source.appliedEffects,undefined);assert.notEqual(index.get('item'),entry);
});
