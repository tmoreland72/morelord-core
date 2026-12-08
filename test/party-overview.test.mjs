import test from 'node:test';
import assert from 'node:assert/strict';
import {boundedActivityHistory, collectPartyOverview} from '../scripts/services/party-overview.js';

test('history is deduplicated, newest first, bounded by age/count, and excludes invalid future dates', () => {
  const now = 100 * 86400000;
  const rows = [{moduleId: 'a', id: '1', at: now - 10}, {moduleId: 'a', id: '1', at: now - 5}, {moduleId: 'b', id: '1', at: now - 1}, {moduleId: 'a', id: 'old', at: 1}, {moduleId: 'a', id: 'future', at: now + 1}, {moduleId: 'a', id: 'bad', at: NaN}];
  assert.deepEqual(boundedActivityHistory(rows, {now, days: 1, limit: 2}).map(row => `${row.moduleId}:${row.id}`), ['b:1', 'a:1']);
  assert.equal(rows.length, 6);
});
test('overview isolates failed providers and passes only permitted characters', async () => {
  const actor = {uuid: 'Actor.own', name: 'Own', type: 'character', hasPlayerOwner: true, isOwner: true};
  const other = {...actor, uuid: 'Actor.other', name: 'Other', isOwner: false};
  globalThis.game = {user: {isGM: false}, actors: [actor, other], users: [], settings: {get: (id, key) => key === 'activityHistoryDays' ? 90 : 250}, modules: [
    {id: 'good', title: 'Good', active: true, api: {partyOverview: ({actors}) => {assert.deepEqual(actors, [actor]); return {activities: [{name: 'Work'}]};}}},
    {id: 'bad', title: 'Bad', active: true, api: {partyOverview: () => {throw Error('unavailable');}}}
  ]};
  try { const result = await collectPartyOverview(); assert.equal(result.activities[0].name, 'Work'); assert.equal(result.notices.length, 1); }
  finally { delete globalThis.game; }
});
