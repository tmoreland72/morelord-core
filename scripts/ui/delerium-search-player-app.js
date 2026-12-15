import { getSkillOptions } from "../services/delerium-search.js";
import { setDisabled } from "./disabled-reason.js";
import { actorIdentity } from "./actor-identity.js";
import {watchSearchCancellation} from './search-cancellation.js';

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class DeleriumSearchPlayerApp extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor(search, session, actorUuid, options = {}) {
    const actorName = game.actors.get(actorUuid?.split(".").pop())?.name;
    super({ ...options, id: options.id ?? `morelord-core-delerium-search-player-${actorUuid?.split(".").pop() ?? game.user.id}`,
      window: { ...options.window, title: actorName ? `Delerium Search — ${actorName}` : `Delerium Search` } });
    this.search = search; this.session = session; this.actorUuid = actorUuid;
    this.searchState = Object.values(session.participants ?? {}).find(state => state.actorUuid === actorUuid) ?? null;
    this.pendingRoll = null; this.rolling = false;
    this.stopCancellationWatch = watchSearchCancellation(this, search.moduleId, session.messageId);
  }
  static DEFAULT_OPTIONS = { id: "morelord-core-delerium-search-player", classes: ["ml-window"], position: { width: 680, height: "auto" }, window: { title: `Delerium Search`, resizable: true } };
  static PARTS = { content: { template: "modules/morelord-core/templates/delerium-search-player.hbs" } };
  setState(state) { this.searchState = state; return this.render(); }
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = await fromUuid(this.actorUuid);
    const skills = getSkillOptions().map(skill => {
      const value = Number(actor?.system?.skills?.[skill.id]?.total ?? actor?.system?.skills?.[skill.id]?.mod ?? 0);
      return { ...skill, modifier: value, modifierLabel: value >= 0 ? `+${value}` : String(value) };
    });
    return foundry.utils.mergeObject(context, { session: this.session, actor: actor ? { name: actor.name, img: actor.img, uuid: actor.uuid } : null, actorIdentity: actor ? actorIdentity({ name: actor.name, img: actor.img }) : "", skills, state: this.searchState }, { inplace: false });
  }
  async _onRender(context, options) {
    await super._onRender?.(context, options);
    this.element.querySelector("[data-action='open-module-documentation']")?.addEventListener("click", () => MorelordCore.ui.documentation.open(this.search.moduleId));
    this.element.querySelectorAll("[data-action='roll']").forEach(button => button.addEventListener("click", event => this.#roll(event)));
    this.element.querySelector("[data-action='decline']")?.addEventListener("click", event => this.#decline(event));
    this.element.querySelector("[data-action='close']")?.addEventListener("click", () => this.close());
  }
  async #roll(event) {
    const button = event.currentTarget;
    const actor = await fromUuid(this.actorUuid);
    if (!actor) return ui.notifications.error("Select a token you own or configure a user character first.");
    if (this.rolling || this.searchState) return;
    this.rolling = true;
    setDisabled(button, "Search check in progress.\nWait for the roll and submission to finish.");
    try {
      const skillId = this.pendingRoll?.skillId ?? button.dataset.skill;
      if (!this.pendingRoll) {
        const result = await MorelordCore.rolls.skill(actor, skillId, { dc: this.session.zone.dc, flavor: `Search for Delerium in the ${this.session.zone.name}`, configure: true, create: false });
        if (!result || result.cancelled) return;
        this.pendingRoll = { skillId, rollData: result.roll.toJSON() };
      }
      await this.setState(await this.search.submit(skillId, this.pendingRoll.rollData));
    } catch (error) { ui.notifications.error(error.message); }
    finally { this.rolling = false; if (button.isConnected) setDisabled(button, ""); }
  }
  async #decline(event) {
    if (this.rolling || this.searchState) return;
    this.rolling = true; setDisabled(event.currentTarget, "Submitting decline.\nWait for the GM to record your response.");
    try { await this.setState(await this.search.submit("decline")); }
    catch (error) { ui.notifications.error(error.message); }
    finally { this.rolling = false; if (event.currentTarget.isConnected) setDisabled(event.currentTarget, ""); }
  }
  async close(options) {
    this.stopCancellationWatch();
    return super.close(options);
  }
}

