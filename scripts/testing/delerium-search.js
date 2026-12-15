import { assert } from "./in-game.js";

// Caller supplies its session-owning facade so both integrations exercise their actual rules.
export function checkDeleriumRules(search) {
  assert(JSON.stringify(search.getSkillOptions()) === JSON.stringify([{ id: "arc", label: "Arcana" }]), "Only Arcana can find delerium.");
  for (const [zone, dc] of [["outer", 10], ["inner", 15]]) {
    const session = search.start(zone);
    try {
      assert(session.zone.dc === dc, `${zone} uses DC ${dc}.`);
      for (const [offset, successes] of [[-1, 0], [0, 1], [4, 1], [5, 2], [10, 2]]) {
        const result = search.attempt(session, { userId: String(offset), skillId: "arc", total: dc + offset });
        assert(result.successes === successes, `${zone}: DC ${offset >= 0 ? "+" : ""}${offset} earns ${successes} successes.`);
      }
      for (const skillId of ["inv", "sur", "his", "nat"]) {
        let rejected = false;
        try { search.attempt(session, { userId: skillId, skillId, total: 30 }); }
        catch { rejected = true; }
        assert(rejected, `${skillId} is not a delerium search skill.`);
      }
      assert(session.successes === 6 && session.failures === 1, "Only accepted Arcana checks count.");
      const natural = search.attempt(session, { userId: "natural20", skillId: "arc", total: dc + 4, naturalD20: 20 });
      assert(natural.successes === 1, "The total must exceed the DC by 5 to earn the additional success.");
    } finally { search.delete?.(session.id); }
  }
}

export const deleriumRulesCheck = {
  id: "core.delerium-search-rules",
  run() { checkDeleriumRules(MorelordCore.deleriumSearch); }
};
