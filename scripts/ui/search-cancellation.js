/** Close a character's pending search window when its GM cancels the saved request. */
export function watchSearchCancellation(app, moduleId, messageId) {
  const hook = Hooks.on('updateChatMessage', message => {
    if (message.id !== messageId) return;
    if (message.getFlag(moduleId, 'request')?.cancelled
      || message.getFlag(moduleId, 'chatSearch')?.status === 'cancelled') void app.close();
  });
  return () => Hooks.off('updateChatMessage', hook);
}
