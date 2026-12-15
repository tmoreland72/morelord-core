import {assert} from './in-game.js';
import {openChatMessage} from '../ui/chat-message.js';

export const chatWindowStackingCheck = {
  id: 'core.chat-cards-follow-native-stacking',
  async run() {
    assert(game.world.id === 'dev1' && game.user.isGM, 'Dev1 and GM required.');
    let message, card, dialog;
    const highWindow = document.createElement('section');
    highWindow.className = 'application';
    highWindow.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;z-index:9800;pointer-events:none';
    document.body.append(highWindow);
    try {
      message = await ChatMessage.create({content: '<p>Disposable window stacking regression.</p>', whisper: [game.user.id]});
      card = await openChatMessage(message);
      assert(Number(getComputedStyle(card.element).zIndex) < 9800, 'Chat card copied an unrelated elevated window instead of following native stacking.');
      dialog = new foundry.applications.api.DialogV2({classes: ['ml-window'], window: {title: 'Stacking regression'}, content: '<div><section class="ml-app ml-app-shell ml-dialog-shell">Disposable focus check.</section></div>', buttons: [{action: 'close', label: 'Close'}]});
      await dialog.render({force: true});
      card.setPosition({left: 30, top: 30, width: 400, height: 300});
      dialog.setPosition({left: 30, top: 30, width: 400, height: 300});
      for (const foreground of [dialog, card, dialog]) {
        foreground.bringToFront();
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const rect = foreground.element.getBoundingClientRect();
        assert(foreground.element.contains(document.elementFromPoint(rect.left + 25, rect.top + 18)), 'Native focus must place the selected popup in front.');
      }
      assert(await openChatMessage(message) === card, 'Reopening a visible card should reuse its native window.');
      assert(Number(getComputedStyle(card.element).zIndex) < 9800, 'Reopening must preserve native stacking.');
    } finally {
      await dialog?.close();
      await card?.close();
      await message?.delete();
      highWindow.remove();
    }
  }
};
