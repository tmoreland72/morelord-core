import test from "node:test";
import assert from "node:assert/strict";
import {
  OBS_UTILS_MODULE_IDS,
  applyObsSpectatorStacking,
  applyObsStreamTransparency,
  getActiveObsUtilsModuleId,
  isObsUtilsObsClient,
  refreshObsUtilsSpectatorIntegration
} from "../scripts/integrations/obs-utils-spectator.js";

function makeGame(overrides = {}) {
  const settings = new Map([
    ["obsMode", false],
    ["obsModeUser", "none"],
    ["obsModeGlobalDisable", false],
    ["forceStreamPageOBSMode", false]
  ]);
  return {
    view: "game",
    user: { id: "obs-user" },
    modules: new Map([["obs-utils", { id: "obs-utils", active: true }]]),
    settings: {
      get: (_module, key) => settings.get(key)
    },
    ...overrides
  };
}

test("OBS module ids include public and premium", () => {
  assert.deepEqual(OBS_UTILS_MODULE_IDS, ["obs-utils", "obs-utils-premium"]);
});

test("isObsUtilsObsClient honors obsModeUser and global disable", () => {
  const game = makeGame();
  assert.equal(isObsUtilsObsClient(game, "obs-utils"), false);
  game.settings.get = (module, key) => {
    if (key === "obsModeUser") return "obs-user";
    if (key === "obsModeGlobalDisable") return false;
    return false;
  };
  assert.equal(isObsUtilsObsClient(game, "obs-utils"), true);
  game.settings.get = (module, key) => {
    if (key === "obsModeUser") return "obs-user";
    if (key === "obsModeGlobalDisable") return true;
    return false;
  };
  assert.equal(isObsUtilsObsClient(game, "obs-utils"), false);
});

test("applyObsStreamTransparency marks html and body", () => {
  const classes = new Set();
  const doc = {
    documentElement: { classList: { add: (...args) => args.forEach(c => classes.add(`html:${c}`)) } },
    body: { classList: { add: (...args) => args.forEach(c => classes.add(`body:${c}`)) } }
  };
  applyObsStreamTransparency(doc);
  assert.ok(classes.has("html:ml-core-obs-stream-transparent"));
  assert.ok(classes.has("body:transparent-bg"));
  assert.ok(classes.has("body:ml-core-obs-stream-transparent"));
});

test("refreshObsUtilsSpectatorIntegration applies stream transparency for assigned OBS user", () => {
  const classes = new Set();
  const doc = {
    documentElement: { classList: { add: (...args) => args.forEach(c => classes.add(`html:${c}`)) } },
    body: {
      classList: { add: (...args) => args.forEach(c => classes.add(`body:${c}`)) },
      querySelectorAll: () => []
    },
    querySelectorAll: () => []
  };
  const game = makeGame({
    view: "stream",
    settings: {
      get: (_module, key) => {
        if (key === "obsModeUser") return "obs-user";
        if (key === "obsModeGlobalDisable") return false;
        return false;
      }
    }
  });
  const originalDocument = globalThis.document;
  globalThis.document = doc;
  try {
    refreshObsUtilsSpectatorIntegration(game);
    assert.ok(classes.has("body:transparent-bg"));
    assert.ok(classes.has("body:ml-core-obs-spectator"));
  } finally {
    globalThis.document = originalDocument;
  }
});

test("getActiveObsUtilsModuleId returns the public module before premium when both are active", () => {
  const game = makeGame({
    modules: new Map([
      ["obs-utils-premium", { active: true }],
      ["obs-utils", { active: true }]
    ])
  });
  assert.equal(getActiveObsUtilsModuleId(game), "obs-utils");
});

test("applyObsSpectatorStacking tags overlay renderer roots", () => {
  const overlayClasses = new Set();
  const doc = {
    body: { classList: { add: () => {} } },
    querySelectorAll: () => [{ classList: { add: c => overlayClasses.add(c) } }]
  };
  applyObsSpectatorStacking(doc);
  assert.ok(overlayClasses.has("ml-core-obs-overlay-root"));
});