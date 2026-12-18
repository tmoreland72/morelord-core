import test from "node:test";
import assert from "node:assert/strict";
import { deleriumSearchSummary } from "../scripts/ui/delerium-search-summary.js";

test("shared Delerium summary shows the Game Master table, outcomes, rewards, and one results action", () => {
  const original = globalThis.game;
  globalThis.game = {actors:new Map([["a",{name:"A < B"}]])};
  try {
    const session = {zone:{name:"Outer City",dc:15},status:"complete",successes:2,failures:1,randomEncounter:false,
      participants:{a:{actorUuid:"Actor.a",total:15,status:"succeeded"},b:{actorUuid:"Actor.missing",status:"declined"}},rewards:[]};
    const html = deleriumSearchSummary(session);
    assert.match(html, /<th>Character<\/th><th>Roll<\/th><th>Result<\/th>/);
    assert.match(html, /A &lt; B<\/td><td>15<\/td><td>Pass/);
    assert.match(html, /Missing character<\/td><td>—<\/td><td>Declined/);
    assert.match(html, /2 successes · 1 failures/);
    assert.match(html, /No delerium found/);
    assert.equal(html.match(/data-ml-core-delerium-results/g).length, 1);
    assert.doesNotMatch(html, /data-ml-core-roll|data-mlgm-actor/);
    assert.match(html, /1 hour per character/);
    session.nearCraterEdge = true;
    assert.match(deleriumSearchSummary(session), /Crater’s Edge: \+1 automatic party success/);
    session.randomEncounter = true;
    session.rewards = [{formula:"3d6",name:"Delerium Chip"}];
    assert.match(deleriumSearchSummary(session), /Random encounter required[\s\S]*3d6 Delerium Chip/);
  } finally { globalThis.game = original; }
});
