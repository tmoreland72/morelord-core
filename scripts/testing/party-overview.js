import {assert} from './in-game.js';
import {PartyOverviewApp} from '../ui/party-overview-app.js';
export const partyOverviewCheck = {id: 'core.party-overview', async run() {
  assert(game.world.id === 'dev1', 'Dev1 required.');
  const result = await MorelordCore.party.overview();
  assert(result.history.length <= game.settings.get('morelord-core', 'activityHistoryLimit'), 'History respects its count limit.');
  assert(!result.notices.length, 'All active module providers complete.');
  const app = new PartyOverviewApp();
  try {
    await app.render({force: true});
    assert(app.element.querySelector('[name="overviewActor"]') && app.element.querySelector('[name="overviewModule"]'), 'Filters render.');
    assert(app.element.querySelector('.ml-form-footer'), 'Core fixed footer renders.');
    assert(MorelordCore.tools.list().some(tool => tool.id === 'morelord-party-overview' && tool.title === 'Morelord Party Activity'), 'Token Controls uses Morelord Party Activity.');
    assert(app.element.querySelectorAll('table.ml-table').length === 3 && !app.element.querySelector('.ml-card'), 'Activities, Supplies, and Recent Activity use tables instead of cards.');
    assert(app.element.querySelectorAll('tbody [data-action="open"]').length === app.rows.length, 'Each data row retains its action.');
    for (const theme of ['dark', 'light']) for (const width of [850, 400]) {
      app.element.classList.remove('theme-dark', 'theme-light'); app.element.classList.add('themed', `theme-${theme}`);
      app.setPosition({width}); await new Promise(resolve => requestAnimationFrame(resolve));
      const content = app.element.querySelector('.window-content');
      assert(content.scrollWidth <= content.clientWidth + 1, 'Tables never overflow the application.');
      for (const wrapper of app.element.querySelectorAll('.ml-horizontal-scroll')) assert(getComputedStyle(wrapper).overflowX === 'auto', 'Wide tables scroll inside their own region.');
      for (const heading of app.element.querySelectorAll('thead th')) assert(getComputedStyle(heading).whiteSpace === 'nowrap' && heading.scrollWidth <= heading.clientWidth + 1, 'Column headings stay on one line without clipping.');
      for (const cell of app.element.querySelectorAll('tbody th[title], tbody td[title]')) assert(getComputedStyle(cell).whiteSpace === 'nowrap' && getComputedStyle(cell).textOverflow === 'ellipsis', 'Data cells use ellipses and retain full-value titles.');
    }
    const cell = app.element.querySelector('tbody th[scope="row"]');
    if (cell) {
      const text = cell.textContent, title = cell.title, height = cell.parentElement.getBoundingClientRect().height;
      try {
        cell.textContent = 'Long table value '.repeat(80); cell.title = cell.textContent;
        await new Promise(resolve => requestAnimationFrame(resolve));
        assert(cell.scrollWidth > cell.clientWidth && cell.parentElement.getBoundingClientRect().height <= height + 1, 'Long data truncates without increasing row height.');
      } finally { cell.textContent = text; cell.title = title; }
    }
    return {activities: result.activities.length, supplies: result.supplies.length, history: result.history.length};
  } finally { await app.close(); }
}};

export const heroConsumerCheck = {id: 'core.responsive-hero-consumers', async run() {
  assert(game.world.id === 'dev1' && game.user.isGM, 'Dev1 GM required.');
  const measurements = [];
  for (const id of ['morelord-core', 'morelord-craftworks', 'morelord-downtime', 'morelord-marketplace', 'morelord-journeys', 'morelord-encounters', 'morelord-game-master']) {
    const module = game.modules.get(id); if (!module?.active) continue;
    const before = new Set(foundry.applications.instances.values());
    const open = id === 'morelord-game-master' ? module.api.openSituations : module.api.open;
    if (!open) continue;
    let result, failure;
    const pending = Promise.resolve(id === 'morelord-journeys' ? new module.api.applications.JourneyApplication().render({force: true}) : open.call(module.api)).then(value => {result = value;}, error => {failure = error;});
    const deadline = Date.now() + 15000;
    while (!result?.element && !failure && ![...foundry.applications.instances.values()].some(app => !before.has(app) && app.rendered) && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 100));
    if (failure) throw failure;
    const apps = result?.element ? [result] : [...foundry.applications.instances.values()].filter(app => !before.has(app) && app.rendered);
    try {
      for (const app of apps) for (const width of [850, 400]) {
        app.setPosition({width, height: 850}); await new Promise(resolve => requestAnimationFrame(resolve));
        for (const hero of app.element.querySelectorAll('.ml-hero')) {
          const bounds = hero.getBoundingClientRect(), body = hero.querySelector('.ml-hero__body');
          assert(!body || body.getBoundingClientRect().width >= 120, `${id}: readable header body at ${width}px.`);
          for (const control of hero.querySelectorAll('button')) assert(control.getBoundingClientRect().right <= bounds.right + 1, `${id}: header actions fit at ${width}px.`);
          measurements.push({moduleId: id, width, bodyWidth: Math.round(body?.getBoundingClientRect().width ?? 0)});
        }
      }
    } finally { for (const app of apps) await app.close(); await pending; }
  }
  assert(measurements.length > 0, 'Live shared headers were checked.');
  return measurements;
}};
