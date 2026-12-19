export const IGNORED_USERS_SETTING = "ignoredUserIds";

export function isIgnored(user) {
  const id = typeof user === "string" ? user : user?.id;
  const settings = globalThis.game?.settings;
  if (!id || !settings?.settings?.has(`morelord-core.${IGNORED_USERS_SETTING}`)) return false;
  return (settings.get("morelord-core", IGNORED_USERS_SETTING) ?? []).includes(id);
}

export function listUsers(users = globalThis.game?.users) {
  return Array.from(users ?? []).filter(user => user && !isIgnored(user));
}

export function activePlayerForActor(actor, { users = globalThis.game?.users } = {}) {
  if (!actor) return null;
  const players = listUsers(users).filter(user => !user.isGM);
  const assigned = players.filter(user => user.character?.uuid === actor.uuid);
  // A disconnected assigned player must fall back to the GM, even when
  // another connected player has shared ownership of the character.
  if (assigned.length) return assigned.find(user => user.active) ?? null;
  return players.find(user => user.active && actor.testUserPermission?.(user, "OWNER")) ?? null;
}
