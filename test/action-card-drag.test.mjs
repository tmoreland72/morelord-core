import test from 'node:test';import assert from 'node:assert/strict';
import {actionCardHTML} from '../scripts/ui/action-card.js';
test('action cards expose an opt-in drag surface separate from their primary and secondary buttons',()=>{
 const options={label:'Favorite',action:'run',id:'one',layout:'compact',controls:'<button type="button">Heart</button>'};
 assert.doesNotMatch(actionCardHTML(options),/ml-action-card__drag-handle/);
 const html=actionCardHTML({...options,dragHandle:true});
 assert.match(html,/<header[^>]*><span class="ml-action-card__drag-handle" role="img" aria-label="Drag to reorder"/);
 assert(html.indexOf('ml-action-card__drag-handle')<html.indexOf('ml-action-card__primary'));
 assert.match(html,/data-action="run"/);assert.match(html,/>Heart<\/button>/);
});
