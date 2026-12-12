import {assert} from './in-game.js';

export const windowPatchesCheck = {
  id: 'core.window-patches-with-monks',
  async run() {
    assert(game.world.id === 'dev1', 'Dev1 required.');
    assert(game.modules.get('monks-little-details')?.active, "Monk's Little Details must be enabled.");
    assert(game.modules.get('lib-wrapper')?.active, 'libWrapper must be enabled.');
    const originalMode = game.settings.get('monks-little-details', 'dual-monitor');
    const conflicts=[];
    const hook=Hooks.on('libWrapper.ConflictDetected',(first,second,target)=>conflicts.push({first,second,target}));
    let app, child, legacy;
    let raises=0;
    class WindowPatchFixture extends foundry.applications.api.ApplicationV2 {
      static DEFAULT_OPTIONS={classes:['ml-window'],position:{width:280,height:200},window:{title:'Window patch regression'}};
      bringToFront(...args) { raises++; return super.bringToFront(...args); }
      async _renderHTML() {const node=document.createElement('section');node.className='ml-app ml-app-shell';node.textContent='Disposable regression fixture';return node;}
      _replaceHTML(result,content) {content.replaceChildren(result);}
    }
    try {
      for(const mode of ['none','left','right']) {
        await game.settings.set('monks-little-details','dual-monitor',mode);
        app=new WindowPatchFixture();
        await app.render({force:true});
        app.setPosition({left:0});
        const result=app.setPosition({width:280,scale:1});
        assert(result?.width===280 && Number.isFinite(result.left),'setPosition preserves the returned geometry.');
        if(mode!=='none') {
          const expected=Math.max(0,Math.min(innerWidth-280,(innerWidth/2-280)/2+(mode==='right'?innerWidth/2:0)));
          assert(Math.abs(result.left-expected)<1,`Monk's ${mode} monitor placement remains active.`);
        }
        app.setPosition({left:40,top:40,width:320,height:240});
        assert(app.position.left===40&&app.position.width===320,'Explicit movement and resizing survive both wrappers.');
        const before=raises;
        assert(await app.render({force:true})===app,'render preserves its return value.');
        assert(raises===before,'Background refresh keeps focus.');
        assert(!Object.hasOwn(app,'bringToFront'),'Refresh restores inherited wrapper lookup.');
        await app.render({force:true,focus:true});
        assert(raises>before,'Explicit focus still raises the window.');
        child=new foundry.applications.api.DialogV2({classes:['ml-window'],window:{title:'Child regression'},content:'<section class="ml-app ml-app-shell ml-dialog-shell">Disposable child.</section>',buttons:[{action:'close',label:'Close'}]});
        await app.renderChild(child);
        child.bringToFront();child.setPosition({left:80,top:80,width:300});
        await child.close();child=null;
        await app.close();app=null;
      }
      const Dialog=foundry.appv1.api.Dialog;
      legacy=new Dialog({title:'Legacy regression',content:'<section class="ml-app ml-app-shell ml-dialog-shell">Disposable legacy dialog.</section>',buttons:{close:{label:'Close'}}},{classes:['ml-window']});
      legacy.render(true);
      for(let i=0;i<100&&!legacy.rendered;i++)await new Promise(resolve=>setTimeout(resolve,20));
      assert(legacy.rendered,'Legacy dialog renders.');
      legacy.bringToTop();legacy.setPosition({left:30,top:30,width:300,height:200});
      assert(conflicts.filter(c=>/morelord/.test(JSON.stringify(c))).length===0,'No Morelord window wrapper conflicts.');
    } finally {
      await child?.close();await app?.close();await legacy?.close();
      await game.settings.set('monks-little-details','dual-monitor',originalMode);
      Hooks.off('libWrapper.ConflictDetected',hook);
    }
  }
};
