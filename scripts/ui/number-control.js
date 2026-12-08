import { setDisabled } from "./disabled-reason.js";
const initialized = new WeakSet();
const escape = value => foundry.utils.escapeHTML(String(value));

export function numberControl({ name, label, value = 1, min = 1, max = 100, step = 1, help = "", layout = "inline" }) {
  if (layout === "stacked") return `<label class="ml-stack" data-gap="1"><span>${escape(label)}</span><span class="ml-stepper" data-layout="stacked"><input name="${escape(name)}" aria-label="${escape(label)}" type="number" min="${escape(min)}" max="${escape(max)}" step="${escape(step)}" value="${escape(value)}" required><button type="button" data-step="up" data-ml-number-step="1" aria-label="Increase ${escape(label)}"><i class="fa-solid fa-chevron-up" aria-hidden="true"></i></button><button type="button" data-step="down" data-ml-number-step="-1" aria-label="Decrease ${escape(label)}"><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button></span></label>`;
  return `<label class="ml-setting-row"><span>${escape(label)}${help ? `<small>${escape(help)}</small>` : ""}</span><span class="ml-stepper"><button type="button" class="ml-icon-button" data-ml-number-step="-1" aria-label="Decrease ${escape(label)}"><i class="fa-solid fa-minus" aria-hidden="true"></i></button><input name="${escape(name)}" aria-label="${escape(label)}" type="number" min="${escape(min)}" max="${escape(max)}" step="${escape(step)}" value="${escape(value)}" required><button type="button" class="ml-icon-button" data-ml-number-step="1" aria-label="Increase ${escape(label)}"><i class="fa-solid fa-plus" aria-hidden="true"></i></button></span></label>`;
}

/** Initialize each new control once. Input min/max/step own its bounds and increment. */
export function activateNumberControls(root, { inputSelector = "input", onChange } = {}) {
  for (const control of root.querySelectorAll(".ml-stepper")) {
    const input = control.querySelector(inputSelector);
    if (!input || initialized.has(control)) continue;
    initialized.add(control);
    const update = () => {
      const min = input.min === "" ? -Infinity : Number(input.min);
      const max = input.max === "" ? Infinity : Number(input.max);
      const step = Number(input.step || 1);
      for (const button of control.querySelectorAll("[data-ml-number-step]")) {
        const next = Number(input.value) + Number(button.dataset.mlNumberStep) * step;
        setDisabled(button, input.disabled ? "Wait for the current action to finish."
          : next < min ? "Minimum reached." : next > max ? "Maximum reached." : "");
      }
    };
    for (const button of control.querySelectorAll("[data-ml-number-step]")) {
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        update();
        if (button.disabled) return;
        Number(button.dataset.mlNumberStep) > 0 ? input.stepUp() : input.stepDown();
        input.dispatchEvent(new Event("change", { bubbles: true }));
        onChange?.(input, Number(input.value));
        update();
      });
    }
    input.addEventListener("input", update);
    input.addEventListener("change", update);
    update();
  }
}
