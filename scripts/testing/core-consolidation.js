import { assert } from './in-game.js';
import { OptionPickerApp } from '../ui/option-picker-app.js';
import { activateNumberControls, numberControl } from '../ui/number-control.js';

export const sharedControlsCheck = {
  id: 'core.consolidated-controls',
  async run() {
    let selected;
    const app = new OptionPickerApp({ single: true, title: 'Select Training', choices: [
      { value: 'ste', label: 'Stealth', category: 'Skills', trainingValue: 'skill:ste' },
      { value: 'smith', label: "Smith's Tools", category: 'Tools' }
    ], onConfirm: choice => { selected = choice; } });
    try {
      await app.render({ force: true });
      assert(!app.element.querySelector('[data-selected-list]'), 'Single selection has no multiple-selection sidebar');
      const search = app.element.querySelector('[data-training-search]');
      search.value = 'Stealth';
      search.dispatchEvent(new Event('input', { bubbles: true }));
      assert(app.element.querySelector('[data-value="smith"]').hidden, 'Search hides nonmatching options');
      const controls = document.createElement('div');
      controls.innerHTML = numberControl({ name: 'investment', label: 'Investment (gp)', value: 100, min: 100, max: 600, step: 250 });
      app.element.querySelector('main').append(controls);
      activateNumberControls(controls);
      activateNumberControls(controls);
      const down = controls.querySelector('[data-ml-number-step="-1"]');
      const up = controls.querySelector('[data-ml-number-step="1"]');
      assert(down.disabled && down.dataset.tooltip, 'Minimum explains why decrement is disabled');
      up.click();
      assert(controls.querySelector('input').value === '350', 'Repeated initialization does not duplicate handlers');
      up.click();
      assert(up.disabled && up.dataset.tooltip, 'Maximum explains why increment is disabled');
      await OptionPickerApp.chooseOption.call(app, { preventDefault() {} }, app.element.querySelector('[data-value="ste"]'));
      assert(selected.trainingValue === 'skill:ste' && !app.rendered, 'Single selection passes the full record and closes');
    } finally { if (app.rendered) await app.close(); }
  }
};
