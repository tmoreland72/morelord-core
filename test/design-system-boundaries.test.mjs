import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';

test('boundary checks catch picker and stepper overrides and ignore temporary copies and exclusions', t => {
  const temporaryRoot = resolve('tmp');
  mkdirSync(temporaryRoot, { recursive: true });
  const root = mkdtempSync(join(temporaryRoot, 'boundary-regression-'));
  t.after(() => { if (dirname(root) === temporaryRoot) rmSync(root, { recursive: true, force: true }); });
  mkdirSync(join(root, 'styles'));
  mkdirSync(join(root, 'tmp'));
  writeFileSync(join(root, 'tmp', 'ignored.js'), 'const options = { config: true };');
  const stylesheet = join(root, 'styles', 'module.css');
  const scan = () => spawnSync(process.execPath, ['tools/check-design-system.mjs', root], { encoding: 'utf8' });
  writeFileSync(stylesheet, '/* .ml-stepper belongs to Core. */\n.feature button:not(.ml-icon-button) { width:auto; }');
  assert.equal(scan().status, 0);
  writeFileSync(stylesheet, '.feature .ml-training-selection__option { padding:0; }\n.feature .ml-stepper { height:1px; }');
  const result = scan();
  assert.equal(result.status, 1);
  assert.match(result.stderr, /define .ml-training-selection__option/);
  assert.match(result.stderr, /define .ml-stepper/);
});
