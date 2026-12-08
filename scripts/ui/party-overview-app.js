import {collectPartyOverview} from '../services/party-overview.js';
import {applyPageLayout} from './page-layout.js';
import {setDisabled} from './disabled-reason.js';
const {ApplicationV2, HandlebarsApplicationMixin} = foundry.applications.api;

export class PartyOverviewApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {id: 'ml-core-party-overview', classes: ['ml-window'], position: {width: 850, height: 760}, window: {title: 'Party Overview', icon: 'fa-solid fa-people-group', resizable: true}, actions: {refresh: this.refresh, open: this.openEntry, documentation: this.documentation, close: this.closeWindow}};
  static PARTS = {content: {template: 'modules/morelord-core/templates/party-overview.hbs'}};
  actorUuid = '';
  moduleId = '';
  rows = [];
  hooks = [];
  constructor(options = {}) {
    super(options);
    for (const event of ['updateActor', 'createItem', 'updateItem', 'deleteItem', 'createChatMessage', 'updateChatMessage', 'deleteChatMessage', 'updateSetting', 'morelordCoreConfigureSourcesChanged']) this.hooks.push([event, Hooks.on(event, () => {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = setTimeout(() => { if (this.rendered) void this.render({force: true}); }, 250);
    })]);
  }
  async close(options) { clearTimeout(this.refreshTimer); for (const [event, id] of this.hooks) Hooks.off(event, id); this.hooks = []; return super.close(options); }
  async _prepareContext() {
    const result = await collectPartyOverview(this);
    this.rows = [];
    for (const key of ['activities', 'supplies', 'history']) result[key] = result[key].map(entry => ({...entry, moduleLabel: entry.moduleName.replace(/^Morelord\s+/, ''), index: this.rows.push(entry) - 1, date: entry.at ? new Date(entry.at).toLocaleString() : ''}));
    return {...result, modules: [...game.modules].filter(module => module.active && module.api?.partyOverview).map(module => ({id: module.id, name: module.title}))};
  }
  async _onRender(context, options) {
    await super._onRender(context, options); applyPageLayout(this);
    for (const [name, field] of [['overviewActor', 'actorUuid'], ['overviewModule', 'moduleId']]) {
      const input = this.element.querySelector(`[name="${name}"]`); input.value = this[field];
      input.addEventListener('change', () => { this[field] = input.value; void this.render({force: true}); });
    }
    for (const button of this.element.querySelectorAll('[data-action="open"]')) { const row = this.rows[Number(button.dataset.index)]; setDisabled(button, row?.open ? '' : row?.disabledReason ?? 'This entry has no available action.'); if (row?.open) button.title = row.openLabel; }
  }
  static async refresh() { await this.render({force: true}); }
  static async openEntry(event, target) { try { await this.rows[Number(target.dataset.index)]?.open?.(); } catch (error) { ui.notifications.error(error.message); } }
  static documentation() { return MorelordCore.ui.documentation.open('morelord-core', 'party-overview'); }
  static closeWindow() { return this.close(); }
}

export function registerPartyOverview() {
  for (const [key, name, value, max] of [['activityHistoryDays', 'Activity History Days', 90, 3650], ['activityHistoryLimit', 'Activity History Entry Limit', 250, 2000]]) {
    game.settings.register('morelord-core', key, {name, hint: 'Limits the history shown in Party Overview. Original module records are preserved.', scope: 'world', config: true, restricted: true, type: Number, default: value, range: {min: 1, max, step: 1}});
  }
  Hooks.once('morelord-core.registerTools', tools => tools.register({id: 'morelord-party-overview', title: 'Morelord Party Activity', icon: 'fa-solid fa-people-group', visible: () => true, onClick: () => new PartyOverviewApp().render({force: true})}));
}
