const escape = value => String(value ?? "").replace(/[&<>"']/g, character => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[character]);

/** Shared results table for both modules; the caller appends its own workflow actions. */
export function deleriumSearchSummary(session) {
  const rows = Object.values(session.participants ?? {}).map(participant => `<tr><td>${escape(globalThis.game?.actors?.get(participant.actorUuid?.split('.').at(-1))?.name ?? "Missing character")}</td><td>${escape(participant.total ?? "—")}</td><td>${participant.status === "declined" ? "Declined" : participant.status === "succeeded" ? "Pass" : "Fail"}</td></tr>`).join("");
  const complete = session.status === "complete";
  return `<section class="ml-chat-card ml-stack"><h3>Delerium Search · ${escape(session.zone.name)}</h3><p>DC ${escape(session.zone.dc)}</p><table><thead><tr><th>Character</th><th>Roll</th><th>Result</th></tr></thead><tbody>${rows}</tbody></table><p>${escape(session.successes)} successes · ${escape(session.failures)} failures</p><p>${complete ? session.randomEncounter ? "Random encounter required." : "No random encounter triggered." : "Waiting for search rolls."}</p>${complete ? `<p>${(session.rewards ?? []).map(reward => `${escape(reward.formula)} ${escape(reward.name)}`).join("<br>") || "No delerium found."}</p>` : ""}${session.result ? `<p>Awarded to ${escape(session.result.recipientName)}.</p>` : ""}${complete ? '<button type="button" data-ml-core-delerium-results>Open Search Results</button>' : ""}</section>`;
}
