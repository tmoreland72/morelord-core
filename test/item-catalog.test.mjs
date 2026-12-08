import test from 'node:test';
import assert from 'node:assert/strict';
import {itemCatalogRow,filterItemCatalog,emptyCatalogFilters,itemCatalogFacets} from '../scripts/services/item-catalog.js';

test('reward catalog includes mundane weapons and armor without price or purchasing requirements',()=>{
 const weapon=itemCatalogRow({_id:'sword',name:'Longsword',type:'weapon',system:{type:{value:'martialM'},price:{value:0},properties:['ver'],mastery:'sap'}},{packId:'test.gear',source:'SRD 5.2'});
 const armor=itemCatalogRow({_id:'mail',name:'Chain Mail',type:'equipment',system:{type:{value:'heavy'},rarities:[]}},{packId:'test.gear',source:'SRD 5.2'});
 assert.equal(itemCatalogRow({_id:'magic',name:'Magic Sword',type:'weapon',system:{rarities:['veryrare']}}).rarityLabel,'Very Rare');
 assert.equal(weapon.rarityKey,'mundane');assert.equal(weapon.listPriceCp,0);assert.equal(armor.rarityKey,'mundane');assert.equal(armor.uuid,'Compendium.test.gear.Item.mail');
 assert.equal(itemCatalogRow({_id:'spell',name:'Spell',type:'spell'}),null);
 const filters=emptyCatalogFilters();filters.rarities.include=['mundane'];assert.equal(filterItemCatalog([weapon,armor],filters).length,2);
 filters.types.include=['weapon'];assert.deepEqual(filterItemCatalog([weapon,armor],filters),[weapon]);
 filters.properties.exclude=['ver'];assert.deepEqual(filterItemCatalog([weapon,armor],filters),[]);
 const facets=itemCatalogFacets([weapon,armor],emptyCatalogFilters());assert.equal(facets.rarities[0].label,'Mundane');assert.equal(facets.rarities[0].count,2);
});

test('catalog source exclusions and price and attunement filters combine',()=>{
 const rows=[{name:'Sword',sourceKey:'srd',listPriceCp:1500,requiresAttunement:false},{name:'Wand',sourceKey:'other',listPriceCp:2000,requiresAttunement:true}];
 const filters=emptyCatalogFilters();filters.sources.exclude=['other'];assert.equal(filterItemCatalog(rows,filters).length,1);
 filters.minPrice='16';assert.equal(filterItemCatalog(rows,filters).length,0);
 filters.sources.exclude=[];filters.attunement='required';assert.equal(filterItemCatalog(rows,filters)[0].name,'Wand');
});
