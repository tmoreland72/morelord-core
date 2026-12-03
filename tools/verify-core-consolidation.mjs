import { startBrowser } from '../../morelord-game-master/tests/browser-driver.mjs';
import { mkdir, writeFile } from 'node:fs/promises';

const url = process.env.FOUNDRY_TEST_URL ?? 'http://127.0.0.1:31400';
const status = await (await fetch(`${url}/api/status`)).json();
if (status.world !== 'dev1') throw Error(`Dev1 required; loaded world: ${status.world}`);
const browser = await startBrowser();
const output = new URL('../test/in-game-reports/', import.meta.url);
const reportName = process.argv.includes('--cleanup') ? '2026-12-02-cleanup-regression' : '2026-12-02-core-consolidation';
await mkdir(output, { recursive: true });
try {
  await browser.command('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await browser.command('Page.navigate', { url: `${url}/join` });
  await browser.wait('document.querySelector("[name=userId], [name=username]") || globalThis.game?.ready');
  await browser.evaluate(`if (!game?.ready) {
    const select = document.querySelector('[name=userId], [name=username]');
    const option = [...select.options].find(option => option.textContent.trim() === 'Chuck' && !option.disabled);
    if (!option) throw Error('Test GM Chuck unavailable');
    select.value = option.value;
    document.querySelector('button[name=join]').click();
  }`);
  await browser.wait('globalThis.game?.ready && globalThis.MorelordCore?.socket?.ready', 60000);
  if (await browser.evaluate('game.world.id') !== 'dev1') throw Error('Dev1 required');
  if (process.argv.includes('--ui-only') || process.argv.includes('--training-only')) {
    await verifyUI(browser, output);
  } else {
  const report = await browser.evaluate(`await (async () => {
    const { runInGameTests } = await import('/modules/morelord-core/scripts/testing/in-game.js');
    const { sharedControlsCheck } = await import('/modules/morelord-core/scripts/testing/core-consolidation.js');
    const { trainingPickerCheck } = await import('/modules/morelord-downtime/scripts/testing/core-consolidation.mjs');
    const { sharedServicesCheck } = await import('/modules/morelord-craftworks/scripts/testing/core-consolidation.mjs');
    const { consolidatedTrayLayoutCheck } = await import('/modules/morelord-game-master/scripts/testing/core-consolidation.mjs');
    const checks = [sharedControlsCheck, trainingPickerCheck, sharedServicesCheck, consolidatedTrayLayoutCheck];
    if (${process.argv.includes('--cleanup')}) checks.push({id:'core.cleanup-macro-references',run(){
      const retired=/getNothingChance|setRecipeFacilityOverride|oppositionDc|sessionHoursForElapsedDays|getDayEncounterDie|createNightEncounterInterruptions|MarketplaceItemModel|PriceModel|TransactionModel/;
      if ([...game.macros].some(macro=>retired.test(String(macro.command??'')))) throw Error('A world macro still references a retired helper.');
    }});
    return runInGameTests({checks});
  })()`);
  report.browserErrors = browser.errors;
  await writeFile(new URL(reportName + '.json', output), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ ok: report.ok, results: report.results, environment: report.environment }));
  const screenshot = await browser.command('Page.captureScreenshot', { format: 'png' });
  await writeFile(new URL(reportName + '.png', output), Buffer.from(screenshot.data, 'base64'));
  if (!report.ok) process.exitCode = 1;
  }
} finally { await browser.close(); }

async function verifyUI(browser, output) {
  const results = [];
  const capture = async name => {
    await browser.evaluate('ui.notifications.clear();');
    const screenshot = await browser.command('Page.captureScreenshot', { format: 'png' });
    const filename = `2026-12-02-consolidation-${name}.png`;
    await writeFile(new URL(filename, output), Buffer.from(screenshot.data, 'base64'));
    return filename;
  };
  await browser.evaluate(`await (async () => {
    for (const app of new Set([...foundry.applications.instances.values(), ...Object.values(ui.windows)])) await app.close();
    game.modules.get('morelord-game-master').api.toggle(false);
    ui.notifications.clear();
  })()`);
  for (const [theme, width] of [['dark', 920], ['light', 460]]) {
    await browser.command('Emulation.setDeviceMetricsOverride', { width: width === 460 ? 540 : 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    const result = await browser.evaluate(`await (async () => {
      const { TrainingSelectionApp } = await import('/modules/morelord-downtime/scripts/apps/creation-apps.mjs');
      const app = new TrainingSelectionApp({choices: Array.from({length: 20}, (_, i) => ({value:String(i),label:'Training option '+(i+1),category:i%2?'Skills':'Tools'}))});
      globalThis.__consolidationApp = app;
      await app.render({force:true});
      document.body.classList.remove('theme-light','theme-dark'); document.body.classList.add('theme-${theme}');
      document.documentElement.style.colorScheme='${theme}';
      app.element.classList.remove('theme-light','theme-dark'); app.element.classList.add('themed','theme-${theme}'); app.element.style.colorScheme='${theme}';
      for(const element of document.querySelectorAll('.application,.window-app,dialog')) if(element!==app.element && !element.contains(app.element)) element.style.visibility='hidden';
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      app.setPosition({left:40,top:40,width:${width},height:760});
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const root=app.element, content=root.querySelector('.window-content');
      return {kind:'training',theme:'${theme}',width:${width},title:root.querySelector('h2').textContent,
        actualWidth:Math.round(root.getBoundingClientRect().width),colorScheme:getComputedStyle(root).colorScheme,overflow:content.scrollWidth>content.clientWidth+2,columns:getComputedStyle(root.querySelector('.ml-training-selection')).gridTemplateColumns,
        accent:getComputedStyle(root).getPropertyValue('--ml-color-accent').trim()};
    })()`);
    result.screenshot = await capture(`training-${theme}-${width}`);
    results.push(result);
    await browser.evaluate('await __consolidationApp.close()');
  }
  if(process.argv.includes('--training-only')) {
    await writeFile(new URL('2026-12-02-consolidation-training-ui.json',output),JSON.stringify({world:'dev1',results},null,2));
    console.log(JSON.stringify(results));return;
  }
  await browser.command('Emulation.setDeviceMetricsOverride', { width:1440,height:1000,deviceScaleFactor:1,mobile:false });
  await browser.evaluate(`document.body.classList.remove('theme-light');document.body.classList.add('theme-dark');document.documentElement.style.colorScheme='dark';`);
  for (const [kind, method] of [['potion','openPotionGenerator'],['scroll','openSpellScrollGenerator'],['spellbook','openSpellbookGenerator']]) {
    const result = await browser.evaluate(`await (async () => {
      const app=await game.modules.get('morelord-craftworks').api.${method}(); globalThis.__consolidationApp=app;
      app.setPosition({left:40,top:40,width:820,height:850});
      const root=app.element, input=root.querySelector('.ml-stepper input');
      if(!input) throw Error('${kind}: Core numeric control missing');
      const control=input.closest('.ml-stepper'), up=control.querySelector('[data-ml-number-step="1"]'),down=control.querySelector('[data-ml-number-step="-1"]');
      const before=Number(input.value); up.click(); const after=Number(input.value); down.click();
      if(after!==before+1 || Number(input.value)!==before) throw Error('${kind}: increment/decrement did not update the input once');
      if(!down.disabled || !down.dataset.tooltip) throw Error('${kind}: missing minimum tooltip');
      return {kind:'${kind}',before,after,restored:Number(input.value),minimumReason:down.dataset.tooltip};
    })()`);
    result.screenshot = await capture(`${kind}-820`);
    results.push(result);
    await browser.evaluate('await __consolidationApp.close()');
  }
  await browser.evaluate(`game.modules.get('morelord-game-master').api.toggle(true);`);
  for (const width of [1440, 800]) {
    await browser.command('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
    await browser.wait('document.querySelector("#mlgm .gm-tray")');
    results.push({kind:'game-master',width,screenshot:await capture(`game-master-${width}`)});
  }
  await writeFile(new URL('2026-12-02-core-consolidation-ui.json', output), JSON.stringify({world:'dev1',results,errors:browser.errors}, null, 2));
  console.log(JSON.stringify({world:'dev1',results}));
}
