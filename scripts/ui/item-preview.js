const previews = new WeakMap();
/** Open a readable item sheet without changing the source's permissions or world data. */
export async function openItemPreview(item, renderOptions = {}) {
  if (!item || item.documentName !== "Item") throw new Error("This item is no longer available.");
  let preview = previews.get(item);
  if (!preview) {
    let document = item;
    if (!item.testUserPermission(game.user, "OBSERVER")) {
      const data = item.toObject();
      delete data._id;
      delete data.folder;
      // Observer access keeps secrets hidden. This document is never saved.
      data.ownership = { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE, [game.user.id]: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER };
      document = new CONFIG.Item.documentClass(data);
    }
    // DocumentSheetV2 derives edit access from ownership, ignoring render({editable:false}).
    class ReadOnlyItemPreview extends document.sheet.constructor {
      get isEditable() { return false; }
    }
    const ApplicationV2 = globalThis.foundry?.applications?.api?.ApplicationV2;
    preview = ApplicationV2 && document.sheet instanceof ApplicationV2
      ? new ReadOnlyItemPreview({ document, id: `morelord-core-item-preview-${foundry.utils.randomID()}` })
      : new ReadOnlyItemPreview(document, { editable: false });
    previews.set(item, preview);
  }
  await preview.render({ force: true, editable: false, ...renderOptions });
  preview.bringToFront?.();
  return preview;
}
