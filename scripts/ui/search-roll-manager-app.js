import {applyPageLayout} from './page-layout.js';
import {setDisabled} from './disabled-reason.js';

const {ApplicationV2, HandlebarsApplicationMixin} = foundry.applications.api;

/** Shared GM progress and recovery controls for character search windows. */
export class SearchRollManagerApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {classes: ['ml-window'], position: {width: 800, height: 'auto'}, window: {title: 'Delerium Search', resizable: true}, actions: {reopen: this.reopen, cancel: this.cancel, finalize: this.finalize, documentation: this.documentation}};
  static PARTS = {content: {template: 'modules/morelord-core/templates/search-roll-manager.hbs'}};

  constructor({messageId, read, reopen, cancel, finalize, moduleId}) {
    super({id: `${moduleId}-search-progress-${messageId}`});
    this.messageId = messageId;
    this.moduleId = moduleId;
    this.readSearch = read;
    this.reopenSearch = reopen;
    this.cancelSearch = cancel;
    this.finalizeSearch = finalize;
    this.updateHook = Hooks.on('updateChatMessage', message => {
      if (message.id === this.messageId && this.rendered) void this.render();
    });
    this.userHook = Hooks.on('updateUser', () => { if (this.rendered) void this.render(); });
  }

  async _prepareContext() {
    if (!game.user.isGM) throw Error('Only a GM can manage search rolls.');
    const session = this.readSearch();
    const rows = (session?.selectedCharacterUuids ?? []).map(uuid => {
      const actor = game.actors.get(uuid.split('.').at(-1));
      const state = Object.values(session.participants ?? {}).find(entry => entry.actorUuid === uuid);
      const player = MorelordCore.users.activePlayerForActor(actor);
      return {uuid, name: actor?.name ?? 'Missing character', status: state?.status ?? 'Waiting',
        pending: !state?.status && session.status === 'open', label: player ? 'Reopen Window' : 'Roll as GM'};
    });
    return {session, rows, open: session?.status === 'open', cancelled: session?.status === 'cancelled'};
  }
  async _onRender(context, options) {
    await super._onRender(context, options); applyPageLayout(this);
    if (this.busy) for (const button of this.element.querySelectorAll('.window-content button')) setDisabled(button, 'Updating search.\nWait for this action to finish.');
  }
  static async reopen(event, target) { await this.perform(() => this.reopenSearch(target.dataset.actorUuid)); }
  static async cancel() { await this.perform(async () => {await this.cancelSearch(); await this.close();}); }
  static async finalize() { await this.perform(() => this.finalizeSearch()); }
  static documentation() { return MorelordCore.ui.documentation.open(this.moduleId); }
  async perform(action) {
    if (this.busy) return;
    this.busy = true;
    for (const button of this.element.querySelectorAll('.window-content button')) setDisabled(button, 'Updating search.\nWait for this action to finish.');
    try { await action(); }
    catch (error) { ui.notifications.error(error.message); }
    finally { this.busy = false; if (this.rendered) await this.render(); }
  }
  async close(options) {
    Hooks.off('updateChatMessage', this.updateHook);
    Hooks.off('updateUser', this.userHook);
    return super.close(options);
  }
}
