import {startBrowser} from '../../morelord-game-master/tests/browser-driver.mjs';
import {mkdir, writeFile} from 'node:fs/promises';
const url = process.env.FOUNDRY_TEST_URL ?? 'http://127.0.0.1:31400';
const status = await (await fetch(`${url}/api/status`)).json();
const consumersOnly = process.argv.includes('--consumers-only');
const researchOnly = process.argv.includes('--research-only');
const popoutOnly=process.argv.includes('--popout-only');
const situationsOnly = process.argv.includes('--situations-only');
const overviewOnly = process.argv.includes('--overview-only');
if (status.world !== 'dev1') throw Error('Dev1 is required. No world was changed.');
const browser = await startBrowser();
const output = new URL('../test/in-game-reports/', import.meta.url);
await mkdir(output, {recursive: true});
try {
  await browser.command('Emulation.setDeviceMetricsOverride', {width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false});
  await browser.command('Page.navigate', {url: `${url}/join`});
  await browser.wait('document.querySelector("[name=userId], [name=username]") || globalThis.game?.ready');
  await browser.evaluate(`if (!game?.ready) {const select = document.querySelector('[name=userId], [name=username]'); const gm = [...select.options].find(option => option.textContent.trim() === 'Chuck' && !option.disabled); if (!gm) throw Error('Test GM unavailable.'); select.value = gm.value; document.querySelector('button[name=join]').click();}`);
  await browser.wait('globalThis.game?.ready && MorelordCore?.socket?.ready', 45000);
  if (await browser.evaluate('game.world.id') !== 'dev1') throw Error('World identity changed.');
  await browser.wait(`!!game.modules.get('morelord-craftworks')?.api?.materialDemand`, 180000);
  await browser.evaluate(`for (const app of foundry.applications.instances.values()) if (app.id === "morelord-core-performance") await app.close();`);
  console.log(JSON.stringify(await browser.evaluate(`({world: game.world.id, core: !!MorelordCore.party, situations: !!game.modules.get('morelord-game-master').api.openSituations})`)));
  const report = await browser.evaluate(`await (async () => {
    const {runInGameTests} = await import('/modules/morelord-core/scripts/testing/in-game.js');
    const {partyOverviewCheck, heroConsumerCheck} = await import('/modules/morelord-core/scripts/testing/party-overview.js');
    const {materialResearchCheck} = await import('/modules/morelord-craftworks/scripts/testing/material-research.mjs');
    const {situationsCheck} = await import('/modules/morelord-game-master/scripts/testing/situations.mjs');
    const {browserPopoutCheck}=await import('/modules/morelord-game-master/scripts/testing/browser-popout.mjs');
    const {sharedCatalogCheck}=await import('/modules/morelord-marketplace/scripts/testing/shared-catalog.mjs');
    const {panelChecks} = await import('/modules/morelord-game-master/scripts/testing/panel.mjs');
    return runInGameTests({checks: ${popoutOnly} ? [browserPopoutCheck] : ${situationsOnly} ? [situationsCheck, sharedCatalogCheck, ...panelChecks] : ${consumersOnly} ? [heroConsumerCheck] : ${overviewOnly} ? [partyOverviewCheck] : ${researchOnly} ? [materialResearchCheck] : [materialResearchCheck, situationsCheck, partyOverviewCheck]});
  })()`);
  console.log(JSON.stringify(report.results));
  if(popoutOnly){const closeReport=await browser.evaluate(`await (async()=>{const {runInGameTests}=await import('/modules/morelord-core/scripts/testing/in-game.js');const {browserCloseCheck}=await import('/modules/morelord-game-master/scripts/testing/browser-popout.mjs');return runInGameTests({checks:[browserCloseCheck]});})()`);report.browserClose=closeReport;report.ok&&=closeReport.ok;console.log(JSON.stringify({browserClose:closeReport.results}));}

  let player;
  try { if (!popoutOnly && !situationsOnly && !consumersOnly && !overviewOnly) {
    const fixture = await browser.evaluate(`await (await import('/modules/morelord-craftworks/scripts/testing/material-research.mjs')).preparePlayerResearchCheck()`);
    player = await startBrowser();
    await player.command('Page.navigate', {url: `${url}/join`});
    await player.wait('!!document.querySelector("[name=userId], [name=username]")');
    await player.evaluate(`{const select=document.querySelector('[name=userId], [name=username]'); const option=[...select.options].find(option=>option.textContent.trim()===${JSON.stringify(fixture.playerName)}&&!option.disabled); if(!option)throw Error('Test player unavailable');select.value=option.value;document.querySelector('button[name=join]').click();} void 0;`);
    await player.wait('!!globalThis.game?.ready && !!game.modules.get("morelord-craftworks")?.api?.materialDemand', 180000);
    if (await player.evaluate('game.world.id') !== 'dev1') throw Error('Player world identity changed.');
    const playerReport = await player.evaluate(`await (async()=>{const {runInGameTests}=await import('/modules/morelord-core/scripts/testing/in-game.js');const {verifyPlayerResearchCheck}=await import('/modules/morelord-craftworks/scripts/testing/material-research.mjs');return runInGameTests({checks:[{id:'craftworks.player-research-and-overview',run:()=>verifyPlayerResearchCheck(${JSON.stringify(fixture)})}]});})()`);
    report.player = playerReport; report.ok &&= playerReport.ok;
    console.log(JSON.stringify({playerResults: playerReport.results})); }
  } finally {
    await player?.close();
    await browser.evaluate(`await (await import('/modules/morelord-craftworks/scripts/testing/material-research.mjs')).cleanupPlayerResearchCheck(); void 0;`);
  }
  if(popoutOnly && report.ok){
    await browser.evaluate("await game.modules.get('morelord-game-master').api.popOut();void 0;");
    const targets=await browser.command('Target.getTargets');const target=targets.targetInfos.find(target=>target.type==='page'&&target.url.includes('/detached/index.html'));
    if(!target)throw Error('Detached browser target unavailable for capture.');
    const {sessionId}=await browser.command('Target.attachToTarget',{targetId:target.targetId,flatten:true});
    const screenshot=await browser.command('Page.captureScreenshot',{format:'png'},sessionId);
    await writeFile(new URL('2026-12-07-game-master-browser-popout.png',output),Buffer.from(screenshot.data,'base64'));
    await browser.evaluate("await [...foundry.applications.instances.values()].find(app=>app.options.classes.includes('ml-game-master-browser')).close();game.modules.get('morelord-game-master').api.toggle(false);void 0;");
  }
  const visuals = [];
  for (const kind of popoutOnly ? [] : situationsOnly ? ['situations'] : consumersOnly ? [] : overviewOnly ? ['overview'] : researchOnly ? ['research'] : ['overview', 'situations', 'research']) {
    await browser.evaluate(`globalThis.__partyVisual = await (async () => {if (${JSON.stringify(kind)} === 'overview') return MorelordCore.party.open(); if (${JSON.stringify(kind)} === 'situations') return game.modules.get('morelord-game-master').api.editSituation(); return game.modules.get('morelord-craftworks').api.openRecipes();})(); void 0;`);
    for (const theme of ['dark', 'light']) for (const width of [850, 400]) {
      const visual = await browser.evaluate(`await (async () => {const app = __partyVisual; app.setPosition({width: ${width}, height: 850, left: 10, top: 10}); app.element.classList.remove('theme-dark', 'theme-light'); app.element.classList.add('themed', 'theme-${theme}'); await document.fonts.ready; await new Promise(resolve => requestAnimationFrame(resolve)); if ('${kind}' === 'situations') app.element.querySelector('.ml-game-master-situation-rewards')?.scrollIntoView({block:'end'}); const content = app.element.querySelector('.window-content'); return {kind: '${kind}', theme: '${theme}', width: ${width}, overflow: content.scrollWidth > content.clientWidth + 1};})()`);
      visuals.push(visual);
      const screenshot = await browser.command('Page.captureScreenshot', {format: 'png'});
      await writeFile(new URL(`2026-12-07-${kind}-${theme}-${width}.png`, output), Buffer.from(screenshot.data, 'base64'));
    }
    await browser.evaluate('await __partyVisual.close(); delete globalThis.__partyVisual;');
  }
  if (situationsOnly) {
    await browser.evaluate("globalThis.__selectorVisual=await game.modules.get('morelord-game-master').api.editSituation(); void 0;");
    for (const field of ['items']) {
      await browser.evaluate(`{const button=__selectorVisual.element.querySelector('[data-field="${field}"]'); button.closest('details').open=true;button.click();} void 0;`);
      await browser.wait("!!document.querySelector('#ml-core-reward-item-picker .ml-marketplace-buy-layout')");
      const screenshot=await browser.command('Page.captureScreenshot',{format:'png'});
      await writeFile(new URL(`2026-12-07-situation-selector-${field}.png`,output),Buffer.from(screenshot.data,'base64'));
      await browser.evaluate("await [...foundry.applications.instances.values()].find(app=>app.id==='ml-core-reward-item-picker').close(); void 0;");
    }
    await browser.evaluate("await __selectorVisual.close();delete globalThis.__selectorVisual;");
  }
  report.visuals = visuals;
  report.ok &&= visuals.every(visual => !visual.overflow);
  await writeFile(new URL(popoutOnly ? '2026-12-07-game-master-popout.json' : situationsOnly ? '2026-12-07-situations.json' : consumersOnly ? '2026-12-07-hero-consumers.json' : overviewOnly ? '2026-12-07-party-tables.json' : researchOnly ? '2026-12-07-research-chat.json' : '2026-12-07-party-features.json', output), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ok: report.ok, summary: report.summary, visuals, errors: browser.errors}));
  if (!report.ok) process.exitCode = 1;
} finally { await browser.close(); }
