import { isSourceAllowed, isUuidAllowed } from './allowed-packs.js';
import { resolveBookLabel } from './source-book-service.js';

export const actorSourceName = value => String(value ?? '').trim().toLocaleLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
const sourceBook = actor => String(actor.system?.source?.book ?? '').trim();

/** Imported Actors retain their original pack rule, or their known book's Actor/Adventure containers. */
export function isWorldActorSourceAllowed(actor) {
  const origin = actor?._stats?.compendiumSource ?? actor?.flags?.core?.sourceId ?? actor?.system?.source?.uuid;
  if (String(origin ?? '').startsWith('Compendium.')) return isUuidAllowed(origin);
  const book = sourceBook(actor);
  if (!book) return true;
  const label = actorSourceName(resolveBookLabel({ book }));
  const packs = Array.from(globalThis.game?.packs ?? []).filter(pack => ['Actor', 'Adventure'].includes(pack.documentName));
  const matching = packs.filter(pack => {
    if (actorSourceName(resolveBookLabel({ pack })) === label) return true;
    const packageName = pack.metadata?.packageName ?? pack.metadata?.package;
    const books = game.modules?.get?.(packageName)?.flags?.dnd5e?.sourceBooks ?? {};
    return Object.keys(books).some(key => actorSourceName(key) === actorSourceName(book)
      || actorSourceName(resolveBookLabel({ book: key, pack })) === label);
  });
  return !matching.length || matching.some(pack => isSourceAllowed(pack));
}

/** Current world NPC data for source catalogs; no adventure or actor is imported. */
export function getWorldActorIndex() {
  return Array.from(globalThis.game?.actors ?? [])
    .filter(actor => actor.type === 'npc' && isWorldActorSourceAllowed(actor))
    .map(actor => {
      const data = actor.toObject();
      // AC and skill modifiers are prepared values which toObject omits.
      data.system.attributes ??= {};
      data.system.attributes.ac = { ...data.system.attributes.ac, value: actor.system.attributes?.ac?.value };
      data.system.attributes.hp = { ...data.system.attributes.hp, max: actor.system.attributes?.hp?.max };
      data.system.skills ??= {};
      data.system.skills.ste = { ...data.system.skills.ste, mod: actor.system.skills?.ste?.mod };
      return { ...data, uuid: actor.uuid };
    });
}

