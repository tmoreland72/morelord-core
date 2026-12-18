import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.foundry={applications:{api:{ApplicationV2:class{},HandlebarsApplicationMixin:Base=>Base}}};
globalThis.Hooks={on:()=>1,off:()=>{}};
const {SearchRollManagerApp}=await import('../scripts/ui/search-roll-manager-app.js');
const button=()=>({disabled:false,attributes:new Map(),setAttribute(key,value){this.attributes.set(key,value);},removeAttribute(key){this.attributes.delete(key);}});

test('search updates never disable the persistent window close button and release their busy state',async()=>{
 const app=new SearchRollManagerApp({moduleId:'test',messageId:'fixture'});
 const close=button(),action=button();let release;const blocked=new Promise(resolve=>{release=resolve;});
 app.element={querySelectorAll:selector=>selector==='button'?[close,action]:selector==='.window-content button'?[action]:[]};
 app.rendered=true;app.render=async()=>{action.disabled=false;};
 const pending=app.perform(()=>blocked);
 assert.equal(app.busy,true);assert.equal(action.disabled,true);assert.equal(close.disabled,false);
 let duplicate=0;await app.perform(()=>{duplicate++;});assert.equal(duplicate,0);
 release();await pending;
 assert.equal(app.busy,false);assert.equal(close.disabled,false);assert.equal(action.disabled,false);
});

test('a failed search action leaves its close button available and allows retry',async()=>{
 const errors=[];globalThis.ui={notifications:{error:message=>errors.push(message)}};
 const app=new SearchRollManagerApp({moduleId:'test',messageId:'fixture'});
 const close=button(),action=button();app.element={querySelectorAll:selector=>selector==='button'?[close,action]:[action]};
 app.rendered=true;app.render=async()=>{action.disabled=false;};
 await app.perform(()=>{throw Error('Failed search action');});
 assert.equal(app.busy,false);assert.equal(close.disabled,false);assert.deepEqual(errors,['Failed search action']);
 let retries=0;await app.perform(()=>{retries++;});assert.equal(retries,1);
});
