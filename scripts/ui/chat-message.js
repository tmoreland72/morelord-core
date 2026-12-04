/** Open the native card visibly without changing message visibility or creating another request. */
export async function openChatMessage(message) {
  if(!message?.isContentVisible)throw Error('This chat message is unavailable or not visible to you.');
  const Popout=foundry.applications.sidebar.apps.ChatPopout;
  let existing=Object.values(message.apps??{}).find(app=>app instanceof Popout&&app.rendered);
  // Native minimized geometry can be reapplied after rendering; recreate collapsed cards.
  if(existing&&(existing.minimized||existing.element.getBoundingClientRect().height<100)){await existing.close();existing=null;}
  const app=existing??new Popout({message,classes:['ml-window','chat-popout','themed']});
  await app.render({force:true});
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const width=Math.max(240,Math.min(480,innerWidth-32)),height=Math.max(180,Math.min(560,innerHeight-48));
  app.element.querySelector('.window-content')?.classList.add('ml-app','ml-app-shell');
  app.bringToFront();
  const top=[...document.querySelectorAll('.application,.ml-window')].filter(element=>element!==app.element&&element.getClientRects().length).reduce((max,element)=>Math.max(max,Number(getComputedStyle(element).zIndex)||0),100);
  const ceiling=Number(getComputedStyle(document.documentElement).getPropertyValue('--z-index-tooltip'))||9999;
  const zIndex=Math.min(ceiling-1,top+1);
  app.setPosition({width,height,left:Math.max(8,(innerWidth-width)/2),top:Math.max(8,(innerHeight-height)/2),zIndex});
  app.element.style.setProperty('z-index',String(zIndex),'important');return app;
}
