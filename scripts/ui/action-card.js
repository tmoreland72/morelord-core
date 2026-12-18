const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const dataAttributes = data => Object.entries(data).map(([key,value]) => {
  if (!/^[a-z][a-zA-Z0-9]*$/.test(key)) throw Error('Invalid card data key.');
  return `data-${key.replace(/[A-Z]/g, letter=>`-${letter.toLowerCase()}`)}="${escape(value)}"`;
}).join(' ');

export function iconButtonHTML({action, label, id = '', icon, pressed, tone}) {
  return `<button type="button" class="ml-icon-button" data-action="${escape(action)}" data-id="${escape(id)}" title="${escape(label)}" data-tooltip="${escape(label)}" aria-label="${escape(label)}"${pressed == null ? '' : ` aria-pressed="${pressed === true}"`}${tone ? ` data-tone="${escape(tone)}"` : ''}><i class="${escape(icon)}" aria-hidden="true"></i></button>`;
}

/** A card surface with a separate primary action and top-right controls. Controls are trusted caller markup. */
export function actionCardHTML({label, action, id, image = '', icon = '', controls = '', labelControls = '', footer = '', shape = '', type = '', textStyle = '', layout = '', dragHandle = false, data = {}}) {
  return `<article class="ml-card ml-action-card" ${textStyle ? `data-text-style="${escape(textStyle)}"` : ''} ${shape ? `data-shape="${escape(shape)}"` : ''} ${layout ? `data-layout="${escape(layout)}"` : ''} ${dataAttributes(data)}><header class="ml-action-card__header">${dragHandle ? '<span class="ml-action-card__drag-handle" role="img" aria-label="Drag to reorder" title="Drag to reorder"><i class="fa-solid fa-grip-vertical" aria-hidden="true"></i></span>' : ''}${['corner','compact'].includes(layout) ? (image ? `<img class="ml-action-card__icon" src="${escape(image)}" alt="" draggable="false">` : `<i class="ml-action-card__icon ${escape(icon)}" aria-hidden="true"></i>`) : ''}${type ? `<span class="ml-action-card__type">${escape(type)}</span>` : ''}${controls}</header><button type="button" class="ml-action-card__primary" data-action="${escape(action)}" data-id="${escape(id)}" title="${escape(label)}" aria-label="${escape(label)}">${['corner','compact'].includes(layout) ? '' : image ? `<img src="${escape(image)}" alt="" draggable="false">` : `<i class="${escape(icon)}" aria-hidden="true"></i>`}<span class="ml-action-card__label ml-card__summary">${escape(label)}</span>${labelControls}</button>${footer}</article>`;
}

/** Keep existing handlers/attributes while changing CRUD actions to accessible icon controls. */
export function iconizeActionButtons(root) {
  for (const button of root?.querySelectorAll?.('button:not(.ml-action-card__primary)') ?? []) {
    if (button.closest('footer, .form-footer, .ml-form-footer')) continue;
    const label = button.getAttribute('aria-label') || button.textContent.trim();
    const verb = label.match(/^(save|edit|delete|remove|favorite|unfavorite|heart)\b/i)?.[1]?.toLowerCase();
    const icon = {save:'fa-floppy-disk',edit:'fa-pen',delete:'fa-trash',remove:'fa-trash',favorite:'fa-heart',unfavorite:'fa-heart',heart:'fa-heart'}[verb];
    if (!icon || (button.classList.contains('ml-icon-button') && !button.textContent.trim())) continue;
    button.classList.add('ml-icon-button');
    button.setAttribute('aria-label', label); button.title = label; button.dataset.tooltip = label;
    const glyph = document.createElement('i'); glyph.className = `fa-solid ${icon}`; glyph.setAttribute('aria-hidden','true');
    button.replaceChildren(glyph);
  }
}

/** Shared reward card: the image/name area opens a preview, with separate recipient controls. */
export function itemRewardCardHTML({action,id,uuid,name,image,quantity,controls=''}){
  return `<article class="ml-card ml-reward-item-row" data-variant="card"><button type="button" class="ml-item-preview-button" data-action="${escape(action)}" data-id="${escape(id)}" data-uuid="${escape(uuid)}" aria-label="Open ${escape(name)}"><img src="${escape(image)}" alt=""><span class="ml-stack" data-gap="1"><span class="ml-reward-item-name">${escape(name)}</span><small>Quantity: ${escape(quantity)}</small></span></button>${controls}</article>`;
}
