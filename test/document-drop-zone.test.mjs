import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveDocumentDrop} from '../scripts/ui/document-drop-zone.js';

test('document drops resolve only the expected type and allowed source', async () => {
 const scene={documentName:'Scene',uuid:'Scene.a'};let reads=0;
 const options={documentName:'Scene',allowed:()=>true,resolve:async()=>{reads++;return scene;}};
 assert.equal(await resolveDocumentDrop({type:'Scene',uuid:scene.uuid},options),scene);
 await assert.rejects(()=>resolveDocumentDrop({type:'Macro',uuid:'Macro.a'},options),/Drop a Scene/);
 await assert.rejects(()=>resolveDocumentDrop({type:'Scene',uuid:scene.uuid},{...options,allowed:()=>false}),/Configure Sources/);
 assert.equal(reads,1);
 await assert.rejects(()=>resolveDocumentDrop({type:'Scene',uuid:scene.uuid},{...options,resolve:async()=>null}),/unavailable/);
});
test('journal drops allow pages but reject a mismatched resolved type', async () => {
  const data = {type:'JournalEntryPage', uuid:'JournalEntry.a.JournalEntryPage.b'};
  const page = {documentName:data.type};
  const options = {documentName:['JournalEntry','JournalEntryPage'],allowed:()=>true,resolve:async()=>page};
  assert.equal(await resolveDocumentDrop(data,options),page);
  await assert.rejects(resolveDocumentDrop({...data,type:'JournalEntry'},options),/unavailable/);
});
