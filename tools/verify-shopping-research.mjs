import { startBrowser } from '../../morelord-game-master/tests/browser-driver.mjs';
import { mkdir, writeFile } from 'node:fs/promises';

const url = process.env.FOUNDRY_TEST_URL || 'http://127.0.0.1:31400';
const sceneOnly = process.argv.includes('--scene-only');
const status = await (await fetch(`${url}/api/status`)).json();
if (status.world !== 'dev1') throw Error(`Dev1 required; loaded world: ${status.world ?? 'unknown'}. No world was changed.`);
const browser = await startBrowser();
const output = new URL('../test/in-game-reports/', import.meta.url);
await mkdir(output, { recursive: true });
try {
  await browser.command('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1100, deviceScaleFactor: 1, mobile: false });
  await browser.command('Page.navigate', { url: `${url}/join` });
  await browser.wait('document.querySelector("[name=userId], [name=username]") || globalThis.game?.ready');
  await browser.evaluate(`if (!game?.ready) { const select = document.querySelector('[name=userId], [name=username]'); const option = [...select.options].find(option => option.textContent.trim() === 'Chuck' && !option.disabled); if (!option) throw Error('Test GM Chuck unavailable.'); select.value = option.value; document.querySelector('button[name=join]').click(); }`);
  await browser.wait('globalThis.game?.ready && globalThis.MorelordCore?.socket?.ready', 60000);
  if (await browser.evaluate('game.world.id') !== 'dev1') throw Error('World identity changed.');
  if (!sceneOnly) await browser.wait("!!game.modules.get('morelord-craftworks')?.api?.downtimeIntegration?.researchOneRecipe && !!globalThis.MorelordDowntime", 180000);
  await browser.evaluate(`for (const app of foundry.applications.instances.values()) if (app.id === 'morelord-core-performance') await app.close(); game.modules.get('morelord-game-master')?.api?.toggle(false); void 0;`);
  const report = await browser.evaluate(`await (async () => {
    const { runInGameTests } = await import('/modules/morelord-core/scripts/testing/in-game.js');
    const { characterKnowledgeCheck } = await import('/modules/morelord-craftworks/scripts/testing/character-knowledge.mjs');
    const { recipeResearchCheck } = await import('/modules/morelord-downtime/scripts/testing/recipe-research.mjs');
    const { cartLayoutCheck, sceneLocationCheck, alphabeticalBuyCheck } = await import('/modules/morelord-marketplace/scripts/testing/cart-location.mjs');
    const { buyVariantLayoutCheck } = await import('/modules/morelord-marketplace/scripts/testing/buy-variant-layout.mjs');
    const { sharedCatalogCheck } = await import('/modules/morelord-marketplace/scripts/testing/shared-catalog.mjs');
    return runInGameTests({ checks: ${sceneOnly} ? [sceneLocationCheck] : [characterKnowledgeCheck, recipeResearchCheck(), cartLayoutCheck(), buyVariantLayoutCheck, sceneLocationCheck, alphabeticalBuyCheck, sharedCatalogCheck] });
  })()`);
  report.browserErrors = browser.errors;
  await writeFile(new URL('2026-12-10-shopping-research.json', output), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ ok: report.ok, results: report.results }));
  if (!report.ok) process.exitCode = 1;
  if (report.ok && !sceneOnly) {
    await browser.evaluate(`globalThis.__shoppingScene = canvas.scene; globalThis.__shoppingGet = game.settings.get; game.settings.get = function(module, key, ...options) { if (!options[0]?.document && module==='morelord-marketplace' && key==='enableLocations') return true; if (!options[0]?.document && module==='morelord-downtime' && key==='projectState') return {sessions:{}}; return __shoppingGet.call(this,module,key,...options); }; const place=MorelordCore.locations.list().find(place=>place.capabilities.some(cap=>cap.type==='marketplace')&&place.sceneIds.some(id=>game.scenes.has(id))); if(place) await game.scenes.get(place.sceneIds.find(id=>game.scenes.has(id))).view(); void 0;`);
    await browser.evaluate(`globalThis.__shoppingVisual = new (await import('/modules/morelord-marketplace/scripts/apps/marketplace-app.js')).MorelordMarketplaceApp(); __shoppingVisual.activeTab = 'buy'; __shoppingVisual.filters.search = 'Splint'; await __shoppingVisual.render({ force: true }); void 0;`);
    for (const [theme, width] of [['dark', 1480], ['light', 850]]) {
      await browser.evaluate(`__shoppingVisual.element.classList.remove('theme-dark','theme-light'); __shoppingVisual.element.classList.add('themed','theme-${theme}'); __shoppingVisual.setPosition({ width: ${width}, height: 820, left: 10, top: 10 }); await document.fonts.ready; await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); void 0;`);
      const capture = await browser.command('Page.captureScreenshot', { format: 'png' });
      await writeFile(new URL(`2026-12-10-shopping-${theme}-${width}.png`, output), Buffer.from(capture.data, 'base64'));
    }
    await browser.evaluate('await __shoppingVisual.close(); delete globalThis.__shoppingVisual; void 0;');
    await browser.evaluate('if(__shoppingScene) await __shoppingScene.view(); game.settings.get=__shoppingGet; delete globalThis.__shoppingScene; delete globalThis.__shoppingGet; void 0;');
    await browser.evaluate(`globalThis.__shoppingVisual = new (await import('/modules/morelord-downtime/scripts/apps/research-project-app.mjs')).ResearchProjectApp({activityType:'research-recipes'}); await __shoppingVisual.render({force:true}); void 0;`);
    for (const [theme, width] of [['dark', 680], ['light', 360]]) {
      await browser.evaluate(`__shoppingVisual.element.classList.remove('theme-dark','theme-light'); __shoppingVisual.element.classList.add('themed','theme-${theme}'); __shoppingVisual.setPosition({ width: ${width}, left: 10, top: 10 }); await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); void 0;`);
      const capture = await browser.command('Page.captureScreenshot', { format: 'png' });
      await writeFile(new URL(`2026-12-10-research-${theme}-${width}.png`, output), Buffer.from(capture.data, 'base64'));
    }
    await browser.evaluate('await __shoppingVisual.close(); delete globalThis.__shoppingVisual; void 0;');
    await browser.evaluate(`globalThis.__shoppingVisual = new (await import('/modules/morelord-core/scripts/ui/item-catalog-picker-app.js')).ItemCatalogPickerApp(); await __shoppingVisual.render({force:true}); void 0;`);
    await browser.wait("!__shoppingVisual.loading && !!__shoppingVisual.element.querySelector('[data-action=addReward]')", 60000);
    report.rewardConsumer = await browser.evaluate(`({ hasRewardActions: !!__shoppingVisual.element.querySelector('[data-action=addReward]'), hasVariants: !!__shoppingVisual.element.querySelector('[data-variant-group]'), columns: getComputedStyle(__shoppingVisual.element.querySelector('.ml-marketplace-buy-layout')).gridTemplateColumns })`);
    const capture = await browser.command('Page.captureScreenshot', { format: 'png' });
    await writeFile(new URL('2026-12-10-shopping-reward-consumer.png', output), Buffer.from(capture.data, 'base64'));
    await browser.evaluate('await __shoppingVisual.close(); delete globalThis.__shoppingVisual; void 0;');
    await writeFile(new URL('2026-12-10-shopping-research.json', output), JSON.stringify(report, null, 2));
  }
} finally { await browser.close(); }
