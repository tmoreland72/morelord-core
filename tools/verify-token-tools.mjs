import {startBrowser} from '../../morelord-game-master/tests/browser-driver.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const url=process.env.FOUNDRY_TEST_URL ?? 'http://127.0.0.1:31400';
const status=await(await fetch(`${url}/api/status`)).json();
if(status.world!=='dev1')throw Error(`Dev1 required; loaded world: ${status.world}`);
const browser=await startBrowser();
try {
  await browser.command('Page.navigate',{url:`${url}/join`});
  await browser.wait('document.querySelector("[name=userId], [name=username]") || globalThis.game?.ready');
  await browser.evaluate(`if(!game?.ready){const select=document.querySelector('[name=userId], [name=username]');const option=[...select.options].find(o=>o.textContent.trim()==='Chuck'&&!o.disabled);if(!option)throw Error('Test GM Chuck unavailable');select.value=option.value;document.querySelector('button[name=join]').click();}`);
  await browser.wait('globalThis.game?.ready && globalThis.MorelordCore?.socket?.ready',45000);
  if(await browser.evaluate('game.world.id')!=='dev1')throw Error('Dev1 required');
  await browser.evaluate(`await (async()=>{for(const app of new Set([...foundry.applications.instances.values(),...Object.values(ui.windows)]))await app.close();})()`);
  const report=await browser.evaluate(`await (async()=>{const {runInGameTests}=await import('/modules/morelord-core/scripts/testing/in-game.js');const {tokenToolsCheck}=await import('/modules/morelord-core/scripts/testing/token-tools.js');return runInGameTests({checks:[tokenToolsCheck]});})()`);
  await mkdir(new URL('../test/in-game-reports/',import.meta.url),{recursive:true});
  await writeFile(new URL('../test/in-game-reports/2026-12-01-token-tools.json',import.meta.url),JSON.stringify(report,null,2));
  const visuals=[];
  await browser.evaluate("await ui.controls.activate({control:'tokens',tool:'select'}); ui.notifications.clear();");
  for(const width of [1280,700]){
    await browser.command('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
    await browser.evaluate(`await document.fonts.ready; for(const element of document.querySelectorAll('.application, .window-app, dialog, [id*=hero-mancer], [id*=welcome]'))if(element.id!=='scene-controls' && !element.contains(ui.controls.element))element.style.visibility='hidden';`);
    const screenshot=await browser.command('Page.captureScreenshot',{format:'png'});
    const filename=`2026-12-01-token-tools-${width}.png`;
    await writeFile(new URL(`../test/in-game-reports/${filename}`,import.meta.url),Buffer.from(screenshot.data,'base64'));
    visuals.push({width,filename});
  }
  report.visuals=visuals;
  await writeFile(new URL('../test/in-game-reports/2026-12-01-token-tools.json',import.meta.url),JSON.stringify(report,null,2));
  console.log(JSON.stringify({ok:report.ok,results:report.results,visuals}));
  if(!report.ok)process.exitCode=1;
} finally {await browser.close();}
