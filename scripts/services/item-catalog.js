import {getAllowedPacks,isUuidAllowed} from './allowed-packs.js';
import {Dnd5eSourceFilterService} from './dnd5e-source-filter-service.js';
import {itemRarity} from './item-rarity.js';
import {copperRate,formatCp} from './currency-service.js';
const RARITY_LABELS={mundane:'Mundane',common:'Common',uncommon:'Uncommon',rare:'Rare',veryrare:'Very Rare',legendary:'Legendary',artifact:'Artifact'};
const physicalTypes=new Set(['weapon','equipment','consumable','tool','loot','container']);
export const CATALOG_FACETS={types:['typeKey','typeLabel'],rarities:['rarityKey','rarityLabel'],sources:['sourceKey','source'],subtypes:['subtypeKey','subtypeLabel'],weaponCategories:['weaponCategoryKey','weaponCategoryLabel'],weaponRanges:['weaponRangeKey','weaponRangeLabel'],properties:['properties'],masteries:['masteries']};
const normalize=value=>String(value??'').trim().toLowerCase();
const title=value=>String(value??'').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,letter=>letter.toUpperCase());
const translated=(value,fallback)=>globalThis.game?.i18n?.localize(typeof value==='string'?value:value?.label??fallback)??fallback;
export function itemCatalogRow(entry,{packId='',source='World Items'}={}) {
  if(!physicalTypes.has(entry.type))return null;
  const system=entry.system??{},config=globalThis.CONFIG?.DND5E??{};
  const rarityKey=itemRarity(system)??'mundane',subtypeKey=system.type?.value??system.type??'';
  const properties=Array.from(system.properties??[]).map(value=>({value,label:translated(config.itemProperties?.[value],title(value))}));
  const mastery=typeof system.mastery==='string'?system.mastery:system.mastery?.value;
  const price=Number(system.price?.value??0)*copperRate(system.price?.denomination??'gp');
  const weaponCategoryKey=entry.type==='weapon'?(String(subtypeKey).startsWith('martial')?'martial':String(subtypeKey).startsWith('simple')?'simple':''):'';
  const weaponRangeKey=entry.type==='weapon'?(String(subtypeKey).endsWith('R')?'ranged':'melee'):'';
  return {uuid:entry.uuid??(packId?`Compendium.${packId}.Item.${entry._id}`:`Item.${entry._id}`),documentId:entry._id,packId,name:entry.name,img:entry.img,
    typeKey:entry.type,typeLabel:translated(globalThis.CONFIG?.Item?.typeLabels?.[entry.type],title(entry.type)),rarityKey,rarityLabel:rarityKey==='mundane'?'Mundane':translated(config.itemRarity?.[rarityKey],RARITY_LABELS[rarityKey]??title(rarityKey)),
    subtypeKey:String(subtypeKey),subtypeLabel:translated(config.weaponTypes?.[subtypeKey]??config.equipmentTypes?.[subtypeKey],title(subtypeKey)),
    sourceKey:normalize(source),source,properties,masteries:mastery?[{value:mastery,label:translated(config.weaponMasteries?.[mastery],title(mastery))}]:[],
    weaponCategoryKey,weaponCategoryLabel:title(weaponCategoryKey),weaponRangeKey,weaponRangeLabel:title(weaponRangeKey),requiresAttunement:Number(system.attunement)>0,
    listPriceCp:Number.isFinite(price)?Math.round(price):0,listPrice:formatCp(Number.isFinite(price)?Math.round(price):0)};
}
export async function loadItemCatalog() {
  const sources=new Dnd5eSourceFilterService(),rows=[],notices=[];
  const add=(entry,pack)=>{
    const source=sources.sourceLabelForItem(entry,{pack});
    const row=itemCatalogRow(entry,{packId:pack?.collection,source:pack?source:source==='Unknown Source'?'World Items':source});
    if(row&&isUuidAllowed(row.uuid)&&sources.isSourceEnabled(source,{itemType:entry.type}))rows.push(row);
  };
  for(const item of game.items)add(item);
  const packs=getAllowedPacks({documentName:'Item'});
  const results=await Promise.allSettled(packs.map(pack=>pack.getIndex({fields:['name','img','type','system.price','system.rarity','system.rarities','system.type','system.properties','system.mastery','system.attunement','system.source']})));
  results.forEach((result,index)=>{if(result.status==='fulfilled')for(const entry of result.value)add(entry,packs[index]);else notices.push(`${packs[index].metadata?.label??packs[index].collection} could not be loaded.`);});
  return {rows:[...new Map(rows.map(row=>[row.uuid,row])).values()].sort((a,b)=>a.name.localeCompare(b.name)),notices};
}
export function emptyCatalogFilters(){return {search:'',attunement:'',minPrice:'',maxPrice:'',...Object.fromEntries(Object.keys(CATALOG_FACETS).map(key=>[key,{include:[],exclude:[]}]))};}
function valuesFor(row,key){const value=row[CATALOG_FACETS[key][0]];return Array.isArray(value)?value.map(entry=>normalize(entry.value)): [normalize(value)];}
export function filterItemCatalog(rows,filters){return rows.filter(row=>{
  if(filters.search&&!normalize(row.name).includes(normalize(filters.search)))return false;
  for(const key of Object.keys(CATALOG_FACETS)){
    const filter=filters[key]??{},values=valuesFor(row,key);
    if(filter.exclude?.some(value=>values.includes(value))||(filter.include?.length&&!filter.include.some(value=>values.includes(value))))return false;
  }
  if(filters.attunement==='required'&&!row.requiresAttunement)return false;
  if(filters.attunement==='not-required'&&row.requiresAttunement)return false;
  if(filters.minPrice!==''&&row.listPriceCp<Number(filters.minPrice)*copperRate('gp'))return false;
  if(filters.maxPrice!==''&&row.listPriceCp>Number(filters.maxPrice)*copperRate('gp'))return false;
  return true;
});}
export function itemCatalogFacets(rows,filters){return Object.fromEntries(Object.entries(CATALOG_FACETS).map(([key,[property,labelProperty]])=>{
  const values=new Map();
  for(const row of rows){const entries=Array.isArray(row[property])?row[property]:[{value:row[property],label:row[labelProperty]}];
    for(const entry of entries){const value=normalize(entry.value);if(!value)continue;const option=values.get(value)??{value,label:entry.label??title(value),count:0};option.count++;values.set(value,option);}}
  return [key,[...values.values()].map(option=>{const state=filters[key]?.include.includes(option.value)?'include':filters[key]?.exclude.includes(option.value)?'exclude':'none';return {...option,state,isIncluded:state==='include',isExcluded:state==='exclude',stateTitle:`${state==='include'?'Include':state==='exclude'?'Exclude':'No filter for'} ${option.label}`};}).sort((a,b)=>a.label.localeCompare(b.label))];
}));}
