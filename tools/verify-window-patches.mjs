import {startBrowser} from '../../morelord-game-master/tests/browser-driver.mjs';
import {mkdir, writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const url = process.env.FOUNDRY_TEST_URL || 'http://127.0.0.1:31400';
const status = await (await fetch(`${url}/api/status`)).json();
if(status.world !== 'dev1') throw Error(`Dev1 required; current world: ${status.world}`);
const baseline = process.argv.includes('--baseline');
const reportDate = process.env.FOUNDRY_TEST_REPORT_DATE || new Date().toISOString().slice(0,10);
if(baseline) {
  await mkdir(new URL('../../morelord-game-master/tmp/',import.meta.url),{recursive:true});
  await writeFile(new URL('../../morelord-game-master/tmp/tray-stack-baseline.mjs',import.meta.url),execFileSync('git',['show','v0.6.2:scripts/tray-stack.mjs'],{cwd:new URL('../../morelord-game-master/',import.meta.url)}));
}
const browser = await startBrowser();
const output = new URL('../test/in-game-reports/',import.meta.url);
await mkdir(output,{recursive:true});
try {
  await browser.command('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.__windowAudit={registrations:[],conflicts:[],warnings:[]};
    for(const level of ['warn','error']) { const original=console[level];console[level]=function(...args){__windowAudit.warnings.push(args.map(value=>String(value)).join(' '));return original.apply(this,args);}; }
    const watch=setInterval(()=>{if(!window.Hooks)return;clearInterval(watch);
      Hooks.on('libWrapper.Register',(id,target,type)=>__windowAudit.registrations.push({id,target,type}));
      Hooks.on('libWrapper.ConflictDetected',(first,second,target)=>__windowAudit.conflicts.push({first,second,target}));
    },0);`});
  await browser.command('Emulation.setDeviceMetricsOverride',{width:1280,height:1000,deviceScaleFactor:1,mobile:false});
  await browser.command('Page.navigate',{url:`${url}/join`});
  await browser.wait('document.querySelector("[name=userId], [name=username]") || globalThis.game?.ready');
  await browser.evaluate(`if(!globalThis.game?.ready){const select=document.querySelector('[name=userId], [name=username]');const user=[...select.options].find(o=>o.textContent.trim()==='Chuck'&&!o.disabled);if(!user)throw Error('Chuck unavailable');select.value=user.value;document.querySelector('button[name=join]').click();}`);
  await browser.wait('globalThis.game?.ready && globalThis.MorelordCore?.socket?.ready',60000);
  if(await browser.evaluate('game.world.id')!=='dev1') throw Error('World changed');
  await browser.wait('!!game.modules.get("morelord-game-master")?.api && !!game.modules.get("morelord-craftworks")?.api',60000);
  const environment=await browser.evaluate(`({world:game.world.id,foundry:game.version,system:game.system.version,modules:[...game.modules].filter(m=>m.active).map(m=>({id:m.id,version:m.version}))})`);
  if(!environment.modules.some(m=>m.id==='monks-little-details'))throw Error('Monks Little Details is not enabled');
  let results=[];
  if(baseline) {
    await browser.evaluate(`await (async()=>{const {installTrayStack}=await import('/modules/morelord-game-master/tmp/tray-stack-baseline.mjs');installTrayStack(document.querySelector('#mlgm'));const dialog=new foundry.applications.api.DialogV2({window:{title:'Baseline conflict'},content:'<p>Disposable regression.</p>',buttons:[{action:'close',label:'Close'}]});try{await dialog.render({force:true});dialog.setPosition({left:20});}finally{await dialog.close();}})()`);
  } else {
    results=await browser.evaluate(`await (async()=>{const {runChecks}=await import('/modules/morelord-core/scripts/testing/in-game.js');const {windowPatchesCheck}=await import('/modules/morelord-core/scripts/testing/window-patches.js');const {panelChecks}=await import('/modules/morelord-game-master/scripts/testing/panel.mjs');return runChecks([windowPatchesCheck,...panelChecks]);})()`);
  }
  if(!baseline && results.every(r=>r.status==='pass')) {
    await browser.command('Emulation.setDeviceMetricsOverride',{width:700,height:700,deviceScaleFactor:1,mobile:false});
    results.push(...await browser.evaluate(`await (async()=>{const {runChecks}=await import('/modules/morelord-core/scripts/testing/in-game.js');const {panelChecks}=await import('/modules/morelord-game-master/scripts/testing/panel.mjs');return runChecks(panelChecks);})()`));
    await browser.evaluate('game.modules.get("morelord-game-master").api.toggle(true);ui.notifications.clear();');
    const shot=await browser.command('Page.captureScreenshot',{format:'png'});
    await writeFile(new URL(`${reportDate}-window-patches-narrow.png`,output),Buffer.from(shot.data,'base64'));
  }
  const audit=await browser.evaluate('__windowAudit');
  const expected=['bringToFront','setPosition','render','renderChild'].map(name=>`foundry.applications.api.ApplicationV2.prototype.${name}`).concat(['bringToTop','setPosition'].map(name=>`foundry.appv1.api.Application.prototype.${name}`));
  if(!baseline) results.push({id:'core.all-global-window-patches-registered',status:expected.every(target=>audit.registrations.some(r=>r.id==='morelord-game-master'&&r.target===target))&&audit.registrations.some(r=>r.id==='morelord-core'&&r.target==='foundry.applications.api.ApplicationV2.prototype.render')?'pass':'fail'});
  const relevantConflicts=audit.conflicts.filter(c=>/morelord/.test(JSON.stringify(c)));
  const relevantWarnings=audit.warnings.filter(w=>/morelord/i.test(w)&&/non-libWrapper|conflict|not allowed|Error detected/i.test(w));
  const packageLocks=await browser.evaluate(`game.data.modules.filter(m=>m.id.startsWith('morelord-')).map(m=>({id:m.id,locked:m.locked}))`);
  const report={baseline,environment,results,...audit,relevantConflicts,relevantWarnings,packageLocks,browserErrors:browser.errors};
  report.ok=baseline?relevantConflicts.length>0||relevantWarnings.length>0:results.every(r=>r.status==='pass')&&!relevantConflicts.length&&!relevantWarnings.length;
  await writeFile(new URL(`${reportDate}-window-patches${baseline?'-baseline':''}.json`,output),JSON.stringify(report,null,2));
  console.log(JSON.stringify({ok:report.ok,baseline,results,registrations:audit.registrations.filter(r=>/morelord|monks-little/.test(r.id)),relevantConflicts,relevantWarnings,browserErrors:browser.errors},null,2));
  if(!report.ok)process.exitCode=1;
} finally { await browser.close(); }
