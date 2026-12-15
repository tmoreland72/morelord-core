import {loadItemCatalog,filterItemCatalog,itemCatalogFacets,emptyCatalogFilters,CATALOG_FACETS} from '../services/item-catalog.js';
import {isUuidAllowed,onConfigureSourcesChanged} from '../services/allowed-packs.js';
import {applyPageLayout} from './page-layout.js';
import {activateCollapsibleSections} from './collapsible-section.js';
import {setDisabled} from './disabled-reason.js';
import {renderPreservingScroll} from './scroll-preservation.js';
import {openItemPreview} from './item-preview.js';
import {hostWindowOptions} from './host-window.js';
const {ApplicationV2,HandlebarsApplicationMixin}=foundry.applications.api;
export class ItemCatalogPickerApp extends HandlebarsApplicationMixin(ApplicationV2){
  static DEFAULT_OPTIONS={id:'ml-core-reward-item-picker',classes:['ml-window','ml-marketplace-module'],position:{width:1280,height:820},window:{title:'Select Reward Items',icon:'fa-solid fa-gift',resizable:true},actions:{addReward:this.addReward,removeReward:this.removeReward,adjustReward:this.adjustReward,confirmRewards:this.confirmRewards,cancel:this.cancel,refreshCatalog:this.refreshCatalog,clearBuyFilters:this.clearFilters,clearSearch:this.clearSearch,cycleFacetFilter:this.cycleFacet,changeBuyPage:this.changePage}};
  static PARTS={content:{template:'modules/morelord-core/templates/item-catalog-picker.hbs'}};
  constructor({selected=[],onConfirm,quantityMode=false}={}){super();this.quantityMode=quantityMode;this.quantities=new Map(selected.map(entry=>[typeof entry === 'string' ? entry : entry.uuid,typeof entry === 'string' ? 1 : entry.quantity]));this.selected=new Set(this.quantities.keys());this.onConfirm=onConfirm;this.filters=emptyCatalogFilters();this.catalog=[];this.notices=[];this.loading=true;this.page=1;this.generation=0;this.stopSources=onConfigureSourcesChanged(()=>void this.reload());}
  async close(options){this.generation++;this.stopSources?.();return super.close(options);}
  _onFirstRender(){void this.reload();}
  async reload(){const generation=++this.generation;this.loading=true;if(this.rendered)void this.render({force:true});const result=await loadItemCatalog();if(generation!==this.generation||!this.rendered)return;this.catalog=result.rows;this.notices=result.notices;this.loading=false;await this.refresh();}
  refresh(){return renderPreservingScroll(this,()=>this.render({force:true}));}
  async _prepareContext(){
    const rows=this.catalog.filter(row=>isUuidAllowed(row.uuid)),facets=itemCatalogFacets(rows,this.filters),filtered=filterItemCatalog(rows,this.filters),pageSize=30,pageCount=Math.max(1,Math.ceil(filtered.length/pageSize));this.page=Math.min(this.page,pageCount);
    const cartItems=[...this.selected].map(uuid=>({...rows.find(row=>row.uuid===uuid),uuid,name:rows.find(row=>row.uuid===uuid)?.name ?? 'Unavailable reward Item',img:rows.find(row=>row.uuid===uuid)?.img ?? 'icons/svg/item-bag.svg',quantity:this.quantities.get(uuid) ?? 1,stockKey:uuid}));
    const start=(this.page-1)*pageSize,weaponScope=!this.filters.types.exclude.includes('weapon')&&(!this.filters.types.include.length||this.filters.types.include.includes('weapon'));
    return {rewardMode:true,isGM:false,isShop:false,isCatalogLoading:this.loading,notices:this.notices,filters:this.filters,buyFacets:facets,
      hasBuyFilters:Boolean(this.filters.search||this.filters.attunement||this.filters.minPrice!==''||this.filters.maxPrice!==''||Object.keys(CATALOG_FACETS).some(key=>this.filters[key].include.length||this.filters[key].exclude.length)),
      buyItems:filtered.slice(start,start+pageSize).map(row=>({...row,rewardSelected:this.selected.has(row.uuid),rewardQuantity:this.quantities.get(row.uuid) ?? 0})),buyResultCount:filtered.length,buyPage:this.page,buyPageCount:pageCount,buyPageStart:filtered.length?start+1:0,buyPageEnd:Math.min(start+pageSize,filtered.length),hasPreviousBuyPage:this.page>1,hasNextBuyPage:this.page<pageCount,previousBuyPage:Math.max(1,this.page-1),nextBuyPage:Math.min(pageCount,this.page+1),
      cartCount:this.selected.size,cartItems,showSubtypeFilters:Boolean(this.filters.types.include.length&&(!this.filters.types.include.includes('weapon')||this.filters.types.include.length>1)&&facets.subtypes.length),showWeaponFilters:weaponScope,showPropertyFilters:weaponScope&&facets.properties.length,showMasteryFilters:weaponScope&&facets.masteries.length,
      attunementAny:!this.filters.attunement,attunementRequired:this.filters.attunement==='required',attunementNotRequired:this.filters.attunement==='not-required'};
  }
  _onRender(){applyPageLayout(this);activateCollapsibleSections(this);for(const button of this.element.querySelectorAll('[data-ml-disabled-reason]'))setDisabled(button,button.dataset.mlDisabledReason);
    this.element.querySelector('[name="search"]')?.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();this.readFilters();this.page=1;void this.refresh();}});
    for(const input of this.element.querySelectorAll('[data-filter-control]'))input.addEventListener('change',()=>{this.readFilters();this.page=1;void this.refresh();});
    this.element.querySelectorAll('[data-link]').forEach(link=>link.addEventListener('click',async event=>{event.preventDefault();if(isUuidAllowed(link.dataset.uuid)){const item=await fromUuid(link.dataset.uuid);if(item)openItemPreview(item,hostWindowOptions(this.element));}}));
    const buttons=this.element.querySelectorAll('[data-action="changeBuyPage"]');for(const button of buttons)if(button.disabled)setDisabled(button,Number(button.dataset.page)===1?'First page.':'Last page.');
  }
  readFilters(){this.filters.search=this.element.querySelector('[name="search"]')?.value??'';this.filters.attunement=this.element.querySelector('[name="rewardAttunement"]:checked')?.value??'';for(const key of ['minPrice','maxPrice'])this.filters[key]=this.element.querySelector(`[name="${key}"]`)?.value??'';}
  static async addReward(event,target){const uuid=target.dataset.uuid;if(!isUuidAllowed(uuid)||!this.catalog.some(row=>row.uuid===uuid))return;const quantity=(this.quantities.get(uuid)??0)+1;if(quantity>999999)return;this.selected.add(uuid);this.quantities.set(uuid,quantity);await this.refresh();}
  static async removeReward(event,target){this.selected.delete(target.dataset.uuid);this.quantities.delete(target.dataset.uuid);await this.refresh();}
  static async adjustReward(event,target){const uuid=target.dataset.stockKey,delta=Number(target.dataset.delta),quantity=delta===0?0:(this.quantities.get(uuid)??0)+delta;if(!Number.isSafeInteger(quantity)||quantity>999999)return;if(quantity<=0){this.quantities.delete(uuid);this.selected.delete(uuid);}else{this.quantities.set(uuid,quantity);this.selected.add(uuid);}await this.refresh();}
  static async confirmRewards(){if([...this.selected].some(uuid=>!isUuidAllowed(uuid)))return ui.notifications.error('Remove rewards excluded by Configure Sources before confirming.');await this.onConfirm?.(this.quantityMode?[...this.selected].map(uuid=>({uuid,quantity:this.quantities.get(uuid)??1})):[...this.selected]);await this.close();}
  static cancel(){return this.close();}
  static refreshCatalog(){return this.reload();}
  static clearFilters(){this.filters=emptyCatalogFilters();this.page=1;return this.refresh();}
  static clearSearch(){this.filters.search='';this.page=1;return this.refresh();}
  static cycleFacet(event,target){this.readFilters();const group=target.dataset.filterGroup,value=target.dataset.filterValue,facet=this.filters[group];if(!facet)return;const include=facet.include.indexOf(value),exclude=facet.exclude.indexOf(value);if(include>=0){facet.include.splice(include,1);facet.exclude.push(value);}else if(exclude>=0)facet.exclude.splice(exclude,1);else facet.include.push(value);this.page=1;return this.refresh();}
  static changePage(event,target){this.readFilters();this.page=Math.max(1,Number(target.dataset.page)||1);return this.refresh();}
}
export async function openItemCatalogPicker({sourceElement,...options}){const host=hostWindowOptions(sourceElement);await foundry.applications.handlebars.loadTemplates(['modules/morelord-core/templates/components/item-catalog.hbs','modules/morelord-core/templates/components/cart-item-line.hbs','modules/morelord-core/templates/components/quantity-controls.hbs']);return new ItemCatalogPickerApp(options).render({force:true,...host});}
