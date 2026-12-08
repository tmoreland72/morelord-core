import test from 'node:test';
import assert from 'node:assert/strict';
import {hostWindowOptions} from '../scripts/ui/host-window.js';
test('child forms follow their originating detached window and main forms remain local',()=>{
 const before=globalThis.foundry;
 try{
  const child={id:'detached-one'},main={};globalThis.foundry={applications:{detached:{windows:new Map([[child.id,{}]]),focused:child}}};
  assert.deepEqual(hostWindowOptions({ownerDocument:{defaultView:child}}),{window:{windowId:child.id}});
  assert.deepEqual(hostWindowOptions({ownerDocument:{defaultView:main}}),{});
  assert.deepEqual(hostWindowOptions(),{window:{windowId:child.id}});
 }finally{globalThis.foundry=before;}
});
