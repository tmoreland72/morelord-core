/** Rules shared by Core/Game Master and Craftworks Delerium Search. */
export const DELERIUM_SEARCH_ZONES = Object.freeze([
  Object.freeze({id: "outer", name: "Outer City", dc: 15}),
  Object.freeze({id: "inner", name: "Inner City", dc: 20})
]);
export const DELERIUM_SEARCH_SKILLS = Object.freeze([
  Object.freeze({id: "arc", label: "Arcana"}),
  Object.freeze({id: "inv", label: "Investigation"}),
  Object.freeze({id: "sur", label: "Survival"})
]);

export function scoreDeleriumSearch(total, dc) {
  const passed = Number.isFinite(Number(total)) && Number(total) >= Number(dc);
  return {passed, successes: passed ? (Number(total) >= Number(dc) + 5 ? 2 : 1) : 0};
}

export function deleriumSearchSetup({nearCraterEdge = false} = {}) {
  const automaticSuccesses = nearCraterEdge === true ? 1 : 0;
  return {durationHours: 1, distanceMiles: 0.25, nearCraterEdge: nearCraterEdge === true, automaticSuccesses, successes: automaticSuccesses, failures: 0};
}
