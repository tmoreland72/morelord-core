import {startBrowser} from '../../morelord-game-master/tests/browser-driver.mjs';
import {mkdir, writeFile} from 'node:fs/promises';

const url = process.env.FOUNDRY_TEST_URL || 'http://127.0.0.1:31400';
const status = await (await fetch(`${url}/api/status`)).json();
if (status.world !== 'dev1') throw Error('Dev1 required; no world switch is permitted.');
const browser = await startBrowser();
try {
  await browser.command('Page.navigate', {url: `${url}/join`});
  await browser.wait('document.querySelector("[name=userId], [name=username]") || globalThis.game?.ready');
  await browser.evaluate(`if(!globalThis.game?.ready){const select=document.querySelector('[name=userId], [name=username]');const user=[...select.options].find(o=>o.textContent.trim()==='Chuck'&&!o.disabled);if(!user)throw Error('Chuck unavailable');select.value=user.value;document.querySelector('button[name=join]').click();}`);
  await browser.wait('globalThis.game?.ready && globalThis.MorelordCore?.ui?.openChatMessage', 60000);
  const report = await browser.evaluate(`await (async()=>{
    if(game.world.id!=='dev1')throw Error('Dev1 required');
    const {runChecks}=await import('/modules/morelord-core/scripts/testing/in-game.js');
    const {chatWindowStackingCheck}=await import('/modules/morelord-core/scripts/testing/chat-window-stacking.js');
    const results=await runChecks([chatWindowStackingCheck]);
    return {world:game.world.id,foundry:game.version,system:game.system.version,results,ok:results.every(r=>r.status==='pass')};
  })()`);
  const output = new URL('../test/in-game-reports/', import.meta.url);
  await mkdir(output, {recursive: true});
  await writeFile(new URL('2026-12-14-chat-window-stacking.json', output), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
  if (!report.ok) process.exitCode = 1;
} finally { await browser.close(); }
