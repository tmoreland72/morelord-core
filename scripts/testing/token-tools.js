import { assert } from './in-game.js';
import { sceneControlKey } from '../ui/tools-registry.js';

export const tokenToolsCheck = { id: 'core.tools-under-token-controls', async run() {
  assert(game.world.id === 'dev1', 'Dev1 required');
  const previous = ui.controls.control?.name ?? 'tokens';
  try {
    await ui.controls.activate({ control: 'tokens', tool: 'select' });
    await ui.controls.render({ force: true });
    assert(!ui.controls.controls.morelord, 'No standalone Morelord control');
    assert(!document.querySelector('[data-control="morelord"]'), 'No standalone crown rendered');
    const tokens = ui.controls.controls.tokens;
    assert(tokens.tools.select && tokens.activeTool === 'select', 'Native Select remains active');
    for (const tool of MorelordCore.tools.list()) {
      const key = sceneControlKey(tool.id);
      assert(tokens.tools[key]?.button === true, `${tool.title} is a Token Controls button`);
      assert(document.querySelector(`button[data-tool="${key}"]`), `${tool.title} is rendered`);
    }
    assert(Boolean(tokens.tools.morelordHome) === game.user.isGM, 'Modules button follows GM visibility');
    if (game.user.isGM) assert(tokens.tools.morelordHome.icon === 'fa-sharp fa-solid fa-user-crown', 'Modules uses the former menu king/crown icon');
    if (game.user.isGM) {
      const existing = foundry.applications.instances.get('morelord-core-modules');
      assert(!existing?.rendered, 'Close Morelord Modules before testing');
      document.querySelector('button[data-tool="morelordHome"]').click();
      await new Promise(resolve => setTimeout(resolve, 250));
      const app = foundry.applications.instances.get('morelord-core-modules');
      assert(app?.rendered, 'King/crown button opens Morelord Modules');
      await app.close();
      assert(ui.controls.controls.tokens.activeTool === 'select', 'Modules button preserves Select');
    }
    let clicks = 0;
    MorelordCore.tools.register({ id: 'morelord-test-token-controls', title: 'Regression fixture', icon: 'fa-solid fa-vial', onClick() { clicks++; } });
    await new Promise(resolve => setTimeout(resolve, 150));
    await ui.controls.activate({ control: 'tokens', tool: 'select' });
    await ui.controls.render({ force: true });
    const button = document.querySelector('button[data-tool="morelordTestTokenControls"]');
    assert(button, 'Registered tool renders under Tokens');
    button.click();
    await new Promise(resolve => setTimeout(resolve, 100));
    assert(clicks === 1, 'Native button click invokes tool exactly once');
    assert(ui.controls.control.name === 'tokens' && ui.controls.controls.tokens.activeTool === 'select', 'Click preserves Tokens and Select');
  } finally {
    MorelordCore.tools.unregister('morelord-test-token-controls');
    await new Promise(resolve => setTimeout(resolve, 150));
    await ui.controls.activate({ control: previous });
  }
} };
