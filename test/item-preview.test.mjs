import test from 'node:test';
import assert from 'node:assert/strict';
import {openItemPreview} from '../scripts/ui/item-preview.js';

test('restricted source uses an unsaved Observer document and every preview is read-only, even for a GM',async()=>{
 let data;class Sheet{constructor(document,options){this.document=document;this.options=options;}get isEditable(){return true;}async render(options){this.renderOptions=options;this.rendered=true;return this;}bringToFront(){this.raised=true;}}
 globalThis.game={user:{id:'player'}};globalThis.CONST={DOCUMENT_OWNERSHIP_LEVELS:{NONE:0,OBSERVER:2}};
 globalThis.CONFIG={Item:{documentClass:class{constructor(value){data=value;this.sheet=new Sheet(this);}}}};
 const source={_id:'source',folder:'private',name:'Example',ownership:{default:0}},restricted={documentName:'Item',testUserPermission:()=>false,toObject:()=>structuredClone(source)};
 const preview=await openItemPreview(restricted);assert.deepEqual(data.ownership,{default:0,player:2});assert.equal(data._id,undefined);assert.equal(data.folder,undefined);assert.equal(preview.isEditable,false);assert.deepEqual(preview.renderOptions,{force:true,editable:false});assert.deepEqual(source.ownership,{default:0});
 const owner={documentName:'Item',testUserPermission:()=>true};owner.sheet=new Sheet(owner);const gmPreview=await openItemPreview(owner);assert.equal(gmPreview.isEditable,false);assert.equal(gmPreview.document,owner);assert.notEqual(gmPreview,owner.sheet);assert.equal(owner.sheet.isEditable,true,'The normal sheet remains editable.');assert.equal(await openItemPreview(owner),gmPreview,'Repeated previews reuse their own window.');await assert.rejects(openItemPreview(null),/no longer available/);
});

test('ApplicationV2 previews receive their document and a separate window identity',async()=>{
 class ApplicationV2{}class Sheet extends ApplicationV2{constructor(options){super();this.options=options;this.document=options.document;}get isEditable(){return true;}async render(){return this;}}
 const previous=globalThis.foundry;globalThis.foundry={applications:{api:{ApplicationV2}},utils:{randomID:()=> 'fixture'}};
 try{const item={documentName:'Item',testUserPermission:()=>true};item.sheet=new Sheet({document:item});const preview=await openItemPreview(item);assert.equal(preview.document,item);assert.equal(preview.options.id,'morelord-core-item-preview-fixture');assert.equal(preview.isEditable,false);assert.equal(item.sheet.isEditable,true);}finally{globalThis.foundry=previous;}
});
