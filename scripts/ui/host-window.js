/** Route child forms to the detached browser containing their originating control. */
export function hostWindowOptions(element) {
  const detached=globalThis.foundry?.applications?.detached;
  const view=element?.ownerDocument?.defaultView ?? detached?.focused;
  return view?.id && detached?.windows.has(view.id) ? {window:{windowId:view.id}} : {};
}
