import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.foundry={applications:{api:{ApplicationV2:class {},HandlebarsApplicationMixin:Base=>Base}}};
const {ItemCatalogPickerApp}=await import('../scripts/ui/item-catalog-picker-app.js');

test('reward cart preserves quantities, decrements, and removes a line at zero',async()=>{
  let refreshes=0;
  const picker={selected:new Set(['Item.a']),quantities:new Map([['Item.a',3]]),refresh:async()=>refreshes++};
  await ItemCatalogPickerApp.adjustReward.call(picker,null,{dataset:{stockKey:'Item.a',delta:'-1'}});
  assert.equal(picker.quantities.get('Item.a'),2);
  await ItemCatalogPickerApp.adjustReward.call(picker,null,{dataset:{stockKey:'Item.a',delta:'1'}});
  assert.equal(picker.quantities.get('Item.a'),3);
  await ItemCatalogPickerApp.adjustReward.call(picker,null,{dataset:{stockKey:'Item.a',delta:'0'}});
  assert.equal(picker.selected.has('Item.a'),false);assert.equal(picker.quantities.has('Item.a'),false);assert.equal(refreshes,3);
});

test('quantity-aware confirmations return quantities while existing picker callbacks retain UUID lists',async()=>{
  let received,closed=false;
  const picker={selected:new Set(['Item.a']),quantities:new Map([['Item.a',4]]),quantityMode:true,onConfirm:async rows=>{received=rows;},close:async()=>{closed=true;}};
  await ItemCatalogPickerApp.confirmRewards.call(picker);
  assert.deepEqual(received,[{uuid:'Item.a',quantity:4}]);assert(closed);
  picker.quantityMode=false;await ItemCatalogPickerApp.confirmRewards.call(picker);assert.deepEqual(received,['Item.a']);
});
