import {hostWindowOptions} from './host-window.js';
/** Open the native card visibly without changing message visibility or creating another request. */
export async function openChatMessage(message, renderOptions = hostWindowOptions()) {
  if(!message?.isContentVisible)throw Error('This chat message is unavailable or not visible to you.');
  const Popout=foundry.applications.sidebar.apps.ChatPopout;
  let existing=Object.values(message.apps??{}).find(app=>app instanceof Popout&&app.rendered);
  // Native minimized geometry can be reapplied after rendering; recreate collapsed cards.
  if(existing&&(existing.minimized||existing.element.getBoundingClientRect().height<100)){await existing.close();existing=null;}
  const app=existing??new Popout({message,classes:['ml-window','chat-popout','themed']});
  await app.render({force:true,...renderOptions});
  const host=app.element.ownerDocument??document,view=host.defaultView??globalThis;
  await new Promise(resolve=>view.requestAnimationFrame(()=>view.requestAnimationFrame(resolve)));
  const width=Math.max(240,Math.min(480,view.innerWidth-32)),height=Math.max(180,Math.min(560,view.innerHeight-48));
  app.element.querySelector('.window-content')?.classList.add('ml-app','ml-app-shell');
  app.bringToFront();
  app.setPosition({width,height,left:Math.max(8,(view.innerWidth-width)/2),top:Math.max(8,(view.innerHeight-height)/2)});
  return app;
}
