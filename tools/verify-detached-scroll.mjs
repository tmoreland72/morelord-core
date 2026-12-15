import {chromium} from 'file:///E:/Code/morelord-gaming-web/node_modules/playwright/index.mjs';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
const styles=(await Promise.all(['morelord-tokens.css','morelord-primitives.css','morelord-components.css'].map(file=>readFile(new URL(`../styles/${file}`,import.meta.url),'utf8')))).join('\n');
const gm=await readFile(new URL('../../morelord-game-master/styles/game-master.css',import.meta.url),'utf8');
const layoutSource=(await readFile(new URL('../scripts/ui/page-layout.js',import.meta.url),'utf8')).replace(/^import .*;$/gm,'').replace('export function','function');
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const page=await browser.newPage({viewport:{width:1000,height:600}}),results=[];
 for(const baseline of [true,false]){
  await page.setContent(`<style>${styles}\n${gm}\n.application{height:550px;display:flex;flex-direction:column}.application>.window-content{flex:1;min-height:0}*{box-sizing:border-box}</style><main class="application ml-window ml-detached-element ml-game-master-browser"><div class="window-content"><section class="ml-app ml-app-shell"><aside id="mlgm" class="ml-window"><section id="mlgm-tray" class="window-content gm-tray ml-page-layout"><div class="ml-app ml-app-shell ml-page-body">${'<p>Scrollable card</p>'.repeat(80)}<footer class="ml-form-footer"><button>Save</button></footer></div></section></aside></section></div></main>`);
  let source=layoutSource;
  if(baseline)source=source.replace('.filter(footer => footer.closest(".ml-window") === root)','').replace('if (element.closest(".ml-window") !== root) continue;','');
  await page.addScriptTag({content:`(()=>{function preserveWindowScroll(){}function activateImageFallbacks(){}function activateCheckStates(){}${source};applyPageLayout({element:document.querySelector('#mlgm')});applyPageLayout({element:document.querySelector('main')});})();`});
  const body=page.locator('#mlgm-tray>.ml-page-body');await body.hover();await page.mouse.wheel(0,500);await page.waitForTimeout(200);
  results.push({baseline,...await body.evaluate(element=>({scrollTop:element.scrollTop,clientHeight:element.clientHeight,scrollHeight:element.scrollHeight,footerInInner:document.querySelector('footer')?.parentElement.id==='mlgm-tray'}))});
 }
 if(results[0].scrollTop!==0||results[1].scrollTop<=0||!results[1].footerInInner)throw Error('Detached scroll regression failed.');
 await mkdir(new URL('../test/browser-reports/',import.meta.url),{recursive:true});
 await writeFile(new URL('../test/browser-reports/detached-scroll.json',import.meta.url),JSON.stringify({ok:true,results},null,2));
 console.log(JSON.stringify({ok:true,results}));
}finally{await browser.close();}
