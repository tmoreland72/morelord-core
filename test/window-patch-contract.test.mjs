import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('Core global window patches use Core registration',()=>{
  for(const file of ['../scripts/ui/background-render.js']) {
    const source=readFileSync(new URL(file,import.meta.url),'utf8');
    assert.match(source,/import \{registerMethodWrapper\}/,file);
    assert.doesNotMatch(source,/prototype\.render\s*=|object\[name\]\s*=/,file);
  }
});
