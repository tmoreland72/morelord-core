import { assert } from "./in-game.js";

// Caller supplies its session-owning facade so both integrations exercise their actual rules.
export function checkDeleriumRules(search) {
  assert(JSON.stringify(search.getSkillOptions()) === JSON.stringify([{ id: "arc", label: "Arcana" }, { id: "inv", label: "Investigation" }, { id: "sur", label: "Survival" }]), "Arcana, Investigation, and Survival can find delerium.");
  for (const [zone, dc] of [["outer", 15], ["inner", 20]]) {
    const session = search.start(zone);
    try {
      assert(session.zone.dc === dc, `${zone} uses DC ${dc}.`);
      for (const [offset, successes] of [[-1, 0], [0, 1], [4, 1], [5, 2], [10, 2]]) {
        const result = search.attempt(session, { userId: String(offset), skillId: "arc", total: dc + offset });
        assert(result.successes === successes, `${zone}: DC ${offset >= 0 ? "+" : ""}${offset} earns ${successes} successes.`);
      }
      for (const skillId of ["his", "nat"]) {
        let rejected = false;
        try { search.attempt(session, { userId: skillId, skillId, total: 30 }); }
        catch { rejected = true; }
        assert(rejected, `${skillId} is not a delerium search skill.`);
      }
      assert(session.successes === 6 && session.failures === 1, "Only accepted search checks count.");
      for (const skillId of ["inv", "sur"]) {
        const result = search.attempt(session, {userId: skillId, skillId, total: dc});
        assert(result.successes === 1, `${skillId} must be accepted at the area's DC.`);
      }
      const natural = search.attempt(session, { userId: "natural20", skillId: "arc", total: dc + 4, naturalD20: 20 });
      assert(natural.successes === 1, "The total must exceed the DC by 5 to earn the additional success.");
    } finally { search.delete?.(session.id); }
  }
  const near = search.start("outer", {nearCraterEdge: true});
  try {
    assert(near.durationHours === 1 && near.successes === 1 && near.automaticSuccesses === 1, "Crater’s Edge grants one automatic party success for a one-hour search.");
    for (const userId of ["failed-a", "failed-b"]) search.attempt(near, {userId, skillId:"sur", total:14, naturalD20:20});
    assert(near.successes === 1 && near.failures === 2, "Failed rolls still count as failures; a natural 20 alone grants no bonus.");
    search.attempt(near, {userId:"passed", skillId:"inv", total:20});
    search.decline(near, {userId:"declined"});
    assert(near.successes === 3 && near.failures === 2, "Location bonus is awarded once to the party, independently of checks and declines.");
  } finally { search.delete?.(near.id); }

}

export const deleriumRulesCheck = {
  id: "core.delerium-search-rules",
  run() { checkDeleriumRules(MorelordCore.deleriumSearch); }
};
