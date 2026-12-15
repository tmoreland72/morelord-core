import { startBrowser } from '../../morelord-game-master/tests/browser-driver.mjs';
import { mkdir, writeFile } from 'node:fs/promises';

const url = process.env.FOUNDRY_TEST_URL || 'http://127.0.0.1:31400';
const status = await (await fetch(`${url}/api/status`)).json();
if (status.world !== 'dev1') throw Error(`Dev1 required; loaded world: ${status.world ?? 'unknown'}.`);
const browser = await startBrowser();
const output = new URL('../test/in-game-reports/', import.meta.url);
await mkdir(output, { recursive: true });
try {
  await browser.command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
  await browser.command('Page.navigate', { url: `${url}/join` });
  await browser.wait('document.querySelector("[name=userId], [name=username]") || globalThis.game?.ready');
  await browser.evaluate(`if (!globalThis.game?.ready) {
    const select = document.querySelector('[name=userId], [name=username]');
    const option = [...select.options].find(option => option.textContent.trim() === 'Chuck' && !option.disabled);
    if (!option) throw Error('Test GM Chuck unavailable.');
    select.value = option.value; document.querySelector('button[name=join]').click();
  }`);
  await browser.wait('globalThis.game?.ready && globalThis.MorelordCore?.socket?.ready', 60000);
  if (await browser.evaluate('game.world.id') !== 'dev1') throw Error('World identity changed.');
  await browser.wait("!!game.modules.get('morelord-craftworks')?.api?.requestDeleriumSearch", 180000);
  await browser.evaluate(`for (const app of foundry.applications.instances.values()) if (app.id === 'morelord-core-performance') await app.close();`);
  const report = await browser.evaluate(`await (async () => {
    const { runInGameTests } = await import('/modules/morelord-core/scripts/testing/in-game.js');
    const { deleriumRulesCheck } = await import('/modules/morelord-core/scripts/testing/delerium-search.js');
    const { deleriumNativeCheck } = await import('/modules/morelord-craftworks/scripts/testing/delerium-native.mjs');
    const { deleriumRollWindowCheck } = await import('/modules/morelord-game-master/scripts/testing/delerium-search.mjs');
    return runInGameTests({checks:[deleriumRulesCheck,deleriumNativeCheck,deleriumRollWindowCheck]});
  })()`);
  report.world = await browser.evaluate('game.world.id');
  report.browserErrors = browser.errors;
  if (report.ok) {
    await browser.evaluate(`await (async () => {
      if (game.world.id !== 'dev1') throw Error('Dev1 required.');
      const {DeleriumSearchPlayerApp} = await import('/modules/morelord-core/scripts/ui/delerium-search-player-app.js');
      const actor = game.actors.find(actor => actor.type === 'character');
      if (!actor) throw Error('No character available for read-only window preview.');
      globalThis.__deleriumVisual = new DeleriumSearchPlayerApp({moduleId:'morelord-core',submit:async()=>{}}, MorelordCore.deleriumSearch.start('outer'), actor.uuid);
      await __deleriumVisual.render({force:true});
    })()`);
    report.visuals = [];
    try {
      for (const theme of ['dark', 'light']) for (const width of [680, 360]) {
        await browser.evaluate(`await (async()=>{
          const app=__deleriumVisual;
          app.element.classList.remove('theme-dark','theme-light');
          app.element.classList.add('themed','theme-${theme}');
          app.element.style.colorScheme='${theme}';
          app.setPosition({width:${width},height:700,left:20,top:20});
          ui.notifications.clear();
          await document.fonts.ready;
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        })()`);
        const state = await browser.evaluate(`(()=>{
          const app=__deleriumVisual,content=app.element.querySelector('.window-content'),footer=content.querySelector(':scope > .ml-form-footer');
          return {theme:'${theme}',width:${width},overflow:content.scrollWidth>content.clientWidth+1,footerVisible:!!footer && footer.getBoundingClientRect().bottom<=innerHeight,arcanaButtons:app.element.querySelectorAll('[data-action="roll"][data-skill="arc"]').length};
        })()`);
        report.visuals.push(state);
        if (state.overflow || !state.footerVisible || state.arcanaButtons !== 1) report.ok = false;
        const screenshot = await browser.command('Page.captureScreenshot', {format:'png'});
        await writeFile(new URL(`2026-12-12-delerium-${theme}-${width}.png`, output), Buffer.from(screenshot.data, 'base64'));
      }
    } finally { await browser.evaluate('await __deleriumVisual.close(); delete globalThis.__deleriumVisual;'); }
  }
  if (report.ok) {
    await browser.evaluate('await (async()=>{const {deleriumSearchSummary}=await import("/modules/morelord-core/scripts/ui/delerium-search-summary.js");const actor=game.actors.find(actor=>actor.type==="character"); const session={status:"complete",zone:{name:"Outer City",dc:10},successes:3,failures:1,randomEncounter:false,participants:{first:{actorUuid:actor.uuid,total:15,status:"succeeded"},second:{actorUuid:actor.uuid,total:12,status:"succeeded"},third:{actorUuid:actor.uuid,total:8,status:"failed"}},rewards:[{formula:"3d6",name:"Delerium Chip"}]}; globalThis.__deleriumSummaryMessage=await ChatMessage.create({content:deleriumSearchSummary(session),whisper:game.users.filter(user=>user.isGM).map(user=>user.id)},{messageMode:"gm"});globalThis.__deleriumChatVisual=await MorelordCore.ui.openChatMessage(__deleriumSummaryMessage);})()');
    report.chatVisuals=[];
    try {
      for (const theme of ['dark','light']) for (const width of [480,320]) {
        await browser.evaluate('await (async()=>{const app=__deleriumChatVisual;app.element.classList.remove("theme-dark","theme-light");app.element.classList.add("theme-'+theme+'");app.element.style.colorScheme="'+theme+'";app.setPosition({width:'+width+',height:650,left:20,top:20});await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));})()');
        const state=await browser.evaluate('(()=>{const content=__deleriumChatVisual.element.querySelector(".window-content");return {theme:"'+theme+'",width:'+width+',overflow:content.scrollWidth>content.clientWidth+1,columns:[...content.querySelectorAll("th")].map(cell=>cell.textContent),actions:content.querySelectorAll("[data-ml-core-delerium-results]").length};})()');
        report.chatVisuals.push(state);
        if(state.overflow || state.columns.join(',')!=='Character,Roll,Result' || state.actions!==1)report.ok=false;
        const screenshot=await browser.command('Page.captureScreenshot',{format:'png'});
        await writeFile(new URL('2026-12-12-delerium-summary-'+theme+'-'+width+'.png',output),Buffer.from(screenshot.data,'base64'));
      }
    } finally {await browser.evaluate('await __deleriumChatVisual.close();await __deleriumSummaryMessage.delete();delete globalThis.__deleriumChatVisual;delete globalThis.__deleriumSummaryMessage;');}
  }
  await writeFile(new URL('2026-12-12-delerium-search.json', output), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
  if (!report.ok) process.exitCode = 1;
} finally { await browser.close(); }
