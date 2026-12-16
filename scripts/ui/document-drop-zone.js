import {isUuidAllowed} from '../services/allowed-packs.js';

export async function resolveDocumentDrop(data, {documentName, resolve = globalThis.fromUuid, allowed = isUuidAllowed} = {}) {
  const types = Array.isArray(documentName) ? documentName : [documentName];
  if (!types.includes(data?.type) || typeof data.uuid !== 'string') throw Error(`Drop a ${types.map(type => type === 'JournalEntry' ? 'Journal Entry' : type === 'JournalEntryPage' ? 'Journal Page' : type).join(' or ')}.`);
  if (!allowed(data.uuid)) throw Error('This document is excluded by Configure Sources.');
  const document = await resolve(data.uuid);
  if (document?.documentName !== data.type) throw Error('The dropped document is unavailable.');
  return document;
}

export function createDocumentDropZone({label, documentName, onDrop, content}) {
  const zone = document.createElement('div');
  zone.className = 'ml-document-drop-zone ml-stack';
  zone.setAttribute('role', 'group'); zone.setAttribute('aria-label', label);
  if(content){zone.dataset.filled='true';zone.append(content);}
  const icon = document.createElement('i'); icon.className = 'fa-solid fa-arrow-down-to-bracket'; icon.setAttribute('aria-hidden', 'true');
  const text = document.createElement('span'); text.textContent = label; if(!content)zone.append(icon, text);
  zone.addEventListener('dragover', event => {event.preventDefault(); event.stopPropagation(); if (event.dataTransfer) event.dataTransfer.dropEffect = 'link'; zone.classList.add('is-dragover');});
  zone.addEventListener('dragleave', () => zone.classList.remove('is-dragover'));
  zone.addEventListener('drop', async event => {
    event.preventDefault(); event.stopPropagation(); zone.classList.remove('is-dragover');
    if (zone.getAttribute('aria-busy') === 'true') return;
    zone.setAttribute('aria-busy', 'true');
    try {
      const data = foundry.applications.ux.TextEditor.implementation.getDragEventData(event);
      await onDrop(await resolveDocumentDrop(data, {documentName}), data);
    } catch (error) {ui.notifications.error(error.message);}
    finally {zone.removeAttribute('aria-busy');}
  });
  return zone;
}
