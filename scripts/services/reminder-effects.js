/** Native reminder effects stay visible until explicitly removed; timed effects keep native expiry. */
export function temporaryEffectData(data) {
  const timed=Boolean(data.duration?.expiry)||Number.isFinite(data.duration?.value);
  data.flags??={};
  data.flags.dnd5e={...data.flags.dnd5e,isTemporary:!timed};
  data.showIcon=globalThis.CONST?.ACTIVE_EFFECT_SHOW_ICON?.ALWAYS??2;
  return data;
}
