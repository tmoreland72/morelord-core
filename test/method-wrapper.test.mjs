import test from 'node:test';
import assert from 'node:assert/strict';
import {registerMethodWrapper} from '../scripts/ui/method-wrapper.js';

test('wrapper registration is idempotent per module and chains without libWrapper', async()=>{
  const calls=[];
  const env={fixture:{run(value){calls.push('native');return value;}}};
  const wrapper=name=>function(wrapped,...args){calls.push(name);return wrapped(...args);};
  assert.equal(registerMethodWrapper('first','fixture.run',wrapper('first'),'WRAPPER',env),true);
  assert.equal(registerMethodWrapper('first','fixture.run',wrapper('duplicate'),'WRAPPER',env),false);
  assert.equal(registerMethodWrapper('second','fixture.run',wrapper('second'),'WRAPPER',env),true);
  const result=Promise.resolve('result');
  assert.equal(env.fixture.run(result),result);
  assert.deepEqual(calls,['second','first','native']);
  assert.equal(registerMethodWrapper('first','fixture.missing',wrapper('missing'),'WRAPPER',env),false);
});

test('libWrapper receives caller-owned registration without replacing its property',()=>{
  const native=()=>{};
  const env={fixture:{run:native},libWrapper:{register(){throw Error('Caller must own registration');}}};
  const calls=[];
  const wrapper=()=>{};
  assert.equal(registerMethodWrapper('consumer','fixture.run',wrapper,'WRAPPER',env,(...args)=>calls.push(args)),true);
  assert.deepEqual(calls,[['consumer','fixture.run',wrapper,'WRAPPER']]);
  assert.equal(env.fixture.run,native);
});
