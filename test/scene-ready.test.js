import test from 'node:test';
import assert from 'node:assert/strict';
import {waitForSceneReady} from '../scripts/services/scene-ready.js';

test('scene readiness waits for the requested canvas rather than the previous scene', async () => {
  const scene={id:'requested',name:'Requested'};
  globalThis.canvas={ready:true,scene:{id:'previous'}};
  try {
    const timer=setTimeout(()=>{canvas.ready=true;canvas.scene=scene;},5);
    try {assert.equal(await waitForSceneReady(scene,{timeoutMs:1000}),scene);}finally{clearTimeout(timer);}
    canvas.ready=false;
    await assert.rejects(()=>waitForSceneReady(scene,{timeoutMs:0}),/did not finish loading/);
  } finally {delete globalThis.canvas;}
});
