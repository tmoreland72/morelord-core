import {writeFile} from 'node:fs/promises';
import {startBrowser} from '../../morelord-game-master/tests/browser-driver.mjs';
const checks = [
  ['morelord-core', '0.9.7', 'party-overview', ['Activity History Days', 'Activity History Entry Limit', 'Morelord Party Activity', 'Column headings never wrap', 'ellipses']],
  ['morelord-craftworks', '0.5.9', 'research', ['Discover Recipes Through Research', 'Crystal Vial', 'Recipes Learned', 'Research chat card', 'whispered to the character']],
  ['morelord-game-master', '0.5.5', 'situations', ['New Situation', 'Select Reward Items', 'Award Rewards', 'Reward Recipient', 'Platinum', 'Electrum', 'Sound', 'Party/Group', 'Drop a Scene here', 'Drop Macros here', 'Drop Journal Entries here', 'Add Reward', 'Confirm Rewards', 'Pop Out', 'Dock in Foundry', 'Mundane', 'left-aligned', 'immediately after', 'recipient controls', 'immediately beside']],
  ['morelord-game-master', '0.5.5', 'game-master-pop-out', ['Pop Out', 'Dock in Foundry', 'separate browser window', 'icon-only', 'far-right edge']],
  ['morelord-downtime', '0.3.3', 'party-overview', ['Party Overview']],
  ['morelord-journeys', '0.6.3', 'party-overview', ['Party Overview']],
  ['morelord-marketplace', '0.12.4', 'party-overview', ['Party Overview']]
];
const results = [];
let browser;
try {
for (const [moduleId, version, anchor, labels] of checks) {
  await browser?.close();
  browser = await startBrowser();
  const url = `https://morelordgaming.com/docs/${moduleId}`;
  const response = await fetch(url, {headers: {'Cache-Control': 'no-cache'}}), html = await response.text();
  await browser.command('Page.navigate', {url: `${url}#${anchor}`});
  await browser.wait(`location.pathname === '/docs/${moduleId}' && !!document.querySelector('[data-doc-part] h2[data-original-id]')`, 20000);
  await browser.evaluate(`await new Promise(resolve=>setTimeout(resolve,1200)); void 0;`);
  const heading = await browser.evaluate(`(()=>{const requested=document.querySelector('[data-requested-document]').dataset.requestedDocument; const target=document.getElementById('${anchor}')??document.getElementById(requested+'--${anchor}');const heading=target?.nextElementSibling?.matches('h2')?target.nextElementSibling:target;return {present:!!target,top:heading?.getBoundingClientRect().top,viewport:innerHeight,scrollY,requested};})()`);
  const result = {url, status: response.status, version, versionPresent: html.includes(version), anchorPresent: heading.present, headingTop: heading.top, scrolled: heading.top >= -80 && heading.top < heading.viewport, labels: labels.map(label => ({label, present: html.includes(label)}))};
  result.ok = response.ok && result.versionPresent && result.anchorPresent && result.scrolled && result.labels.every(label => label.present);
  results.push(result);
}
} finally { await browser?.close(); }
for (const [path, expected] of [['/api/health', 200], ['/api/system/auth-status', 404]]) {
  const response = await fetch(`https://morelordgaming.com${path}`);
  results.push({url: response.url, status: response.status, ok: response.status === expected});
}
const report = {verifiedAt: new Date().toISOString(), websiteVersion: process.argv[2] ?? null, ok: results.every(result => result.ok), results};
await writeFile(new URL('../test/in-game-reports/2026-12-07-party-documentation.json', import.meta.url), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report));
if (!report.ok) process.exitCode = 1;
