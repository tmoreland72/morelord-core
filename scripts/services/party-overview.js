import {listCharacterActors} from '../ui/actor-participation.js';

export function boundedActivityHistory(entries, {days = 90, limit = 250, now = Date.now()} = {}) {
  const cutoff = now - Math.max(1, Math.min(3650, Number(days) || 90)) * 86400000;
  const newest = new Map();
  for (const entry of entries) {
    if (!Number.isFinite(entry.at) || entry.at < cutoff || entry.at > now) continue;
    const key = `${entry.moduleId}:${entry.id}`;
    if (!newest.has(key) || entry.at > newest.get(key).at) newest.set(key, entry);
  }
  return [...newest.values()]
    .sort((a, b) => b.at - a.at).slice(0, Math.max(1, Math.min(2000, Number(limit) || 250)));
}

/** Providers read their existing records. Core keeps no second campaign log. */
export async function collectPartyOverview({actorUuid = '', moduleId = ''} = {}) {
  const actors = listCharacterActors({ownedOnly: !game.user.isGM}).filter(actor => !actorUuid || actor.uuid === actorUuid);
  const activities = [], supplies = [], history = [], notices = [];
  const modules = [...game.modules].filter(module => module.active && module.api?.partyOverview && (!moduleId || module.id === moduleId));
  const outcomes = await Promise.allSettled(modules.map(async module => module.api.partyOverview({actors, actorUuid, user: game.user})));
  outcomes.forEach((outcome, index) => {
    const module = modules[index];
    if (outcome.status === 'rejected') { notices.push(`${module.title}: overview unavailable. Open the module to review its records.`); return; }
    for (const [target, key] of [[activities, 'activities'], [supplies, 'supplies'], [history, 'history']]) {
      for (const entry of outcome.value?.[key] ?? []) target.push({...entry, moduleId: module.id, moduleName: module.title});
    }
  });
  return {actors, activities, supplies, notices, history: boundedActivityHistory(history, {
    days: game.settings.get('morelord-core', 'activityHistoryDays'), limit: game.settings.get('morelord-core', 'activityHistoryLimit')
  })};
}
