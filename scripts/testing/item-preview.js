import {assert} from './in-game.js';
import {openItemPreview} from '../ui/item-preview.js';
export const itemPreviewReadOnlyCheck={id:'core.item-preview-read-only',async run(){
 assert(game.world.id==='dev1','Dev1 required.');const source=new CONFIG.Item.documentClass({name:'Unsaved read-only preview regression',type:'loot'}),before=JSON.stringify(source.toObject()),editable=source.sheet.isEditable;let preview;
 try{preview=await openItemPreview(source);assert(preview.rendered&&!preview.isEditable,'Preview stays read-only independently of source ownership.');assert(preview!==source.sheet,'Preview has its own sheet instance.');assert(source.sheet.isEditable===editable,'Normal item-sheet edit access is preserved.');assert(JSON.stringify(source.toObject())===before,'Preview changes no source fields.');}finally{await preview?.close();}
}};
