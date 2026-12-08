const {ApplicationV2} = foundry.applications.api;

export {hostWindowOptions} from './host-window.js';

class DetachedElementApp extends ApplicationV2 {
  static DEFAULT_OPTIONS={classes:['ml-window','ml-detached-element'],window:{title:'Morelord',resizable:true},position:{width:1200,height:850}};
  constructor({element,onClose,...options}) {super(options);this.content=element;this.restore=document.createComment('Morelord detached element');element.before(this.restore);this.onRestore=onClose;}
  async _renderHTML() {const shell=document.createElement('section');shell.className='ml-app ml-app-shell';shell.append(this.content);return shell;}
  _replaceHTML(result,content) {content.append(result);}
  _canAttach() {return false;}
  async close(options) {
    if(this.restore?.isConnected) {this.restore.replaceWith(this.content);this.restore=null;this.onRestore?.();}
    return super.close(options);
  }
}

export async function openDetachedElement({element,title,id='ml-detached',classes=[],onClose}) {
  if(!foundry.applications.detached?.openWindow)throw Error('Detached browser windows require Foundry 14.');
  const windowId=`${id}-${foundry.utils.randomID()}`;
  const win=await foundry.applications.detached.openWindow({id:windowId,position:{width:1200,height:850},source:element.ownerDocument.defaultView});
  const app=new DetachedElementApp({element,onClose,id:windowId,classes:['ml-window','ml-detached-element',...classes],window:{title,resizable:true}});
  try {await app.render({force:true,window:{windowId:win.id}});win.document.title=title;return app;}
  catch(error) {await app.close();win.close();throw error;}
}
