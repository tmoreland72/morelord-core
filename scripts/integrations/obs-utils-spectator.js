/** obs-utils compatibility: keep /stream overlay browser sources transparent and the /game map visible beneath overlays. */

export const OBS_UTILS_MODULE_IDS = Object.freeze(["obs-utils", "obs-utils-premium"]);

const STREAM_TRANSPARENT_CLASS = "ml-core-obs-stream-transparent";
const SPECTATOR_CLASS = "ml-core-obs-spectator";
const OVERLAY_SELECTOR = ".overlay-renderer";

/**
 * @param {Game} game
 * @param {string} moduleId
 */
export function isObsUtilsObsClient(game, moduleId) {
  if (typeof globalThis.window !== "undefined" && globalThis.window.obsstudio) return true;
  if (!game?.settings?.get) return false;
  if (game.settings.get(moduleId, "obsModeGlobalDisable")) return false;
  if (game.settings.get(moduleId, "obsMode")) return true;
  if (game.settings.get(moduleId, "obsModeUser") === game.user?.id) return true;
  if (game.settings.get(moduleId, "forceStreamPageOBSMode") && game.view === "stream") return true;
  return false;
}

/**
 * @param {Game} game
 */
export function getActiveObsUtilsModuleId(game) {
  for (const id of OBS_UTILS_MODULE_IDS) {
    const mod = game.modules?.get?.(id);
    if (mod?.active) return id;
  }
  return null;
}

/**
 * @param {Document | undefined} doc
 */
export function applyObsStreamTransparency(doc = globalThis.document) {
  if (!doc?.documentElement) return;
  doc.documentElement.classList.add(STREAM_TRANSPARENT_CLASS);
  doc.body?.classList.add("transparent-bg", STREAM_TRANSPARENT_CLASS);
}

/**
 * @param {Document | undefined} doc
 */
export function applyObsSpectatorStacking(doc = globalThis.document) {
  if (!doc?.body) return;
  doc.body.classList.add(SPECTATOR_CLASS);
  for (const root of doc.querySelectorAll(OVERLAY_SELECTOR)) {
    root.classList.add("ml-core-obs-overlay-root");
  }
}

/**
 * @param {Game} game
 */
export function refreshObsUtilsSpectatorIntegration(game) {
  const moduleId = getActiveObsUtilsModuleId(game);
  if (!moduleId || !isObsUtilsObsClient(game, moduleId)) return;
  if (game.view === "stream") applyObsStreamTransparency();
  if (game.view === "game" || game.view === "stream") applyObsSpectatorStacking();
}

export function registerObsUtilsSpectatorIntegration() {
  Hooks.once("init", () => {
    Hooks.on("obs-utils.streamModeInit", () => refreshObsUtilsSpectatorIntegration(game));
    Hooks.once("ready", () => refreshObsUtilsSpectatorIntegration(game));
    Hooks.on("obs-utils.init", () => refreshObsUtilsSpectatorIntegration(game));
  });

  if (typeof MutationObserver === "function") {
    Hooks.once("ready", () => {
      if (!getActiveObsUtilsModuleId(game)) return;
      const observer = new MutationObserver(() => applyObsSpectatorStacking());
      observer.observe(document.body, { childList: true, subtree: true });
    });
  }
}