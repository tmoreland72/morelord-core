import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnchantedItem} from '../scripts/services/item-enchantment.js';
test('native enchantment preparation validates compatibility and never writes source items',async()=>{
 class Item{constructor(data){this.data=structuredClone(data);}toObject(){return structuredClone(this.data);}}
 const base=new Item({_id:'base',name:'Armor',effects:[]}),before=base.toObject();
 const effect={type:'enchantment',clone:changes=>({toObject:()=>({system:{changes:[{key:'system.strength',value:0}]},...changes})})};
 let allowed=true,prepared=0;
 const activity={uuid:'activity',effects:[{_id:'profile'}],item:{effects:new Map([['profile',effect]])},canEnchant:()=>allowed,getAppliedEffectChanges:()=>({})};
 const options={ItemClass:Item,EffectClass:{forApplication:async changes=>{prepared++;return changes;}},utils:{mergeObject:(a,b)=>({...a,...b}),randomID:()=>'fresh'}};
 const result=await createEnchantedItem(base,activity,'profile',options);
 assert.deepEqual(base.toObject(),before);assert.equal(result.data._id,undefined);assert.equal(result.data.effects[0]._id,'fresh');assert.equal(prepared,1);
 allowed=[{message:'Incompatible armor'}];await assert.rejects(createEnchantedItem(base,activity,'profile',options),/Incompatible armor/);
 await assert.rejects(createEnchantedItem(base,activity,'missing',options),/local native/);
 await assert.rejects(createEnchantedItem(base,activity,'profile',{...options,EffectClass:{}}),/unavailable/);
});
