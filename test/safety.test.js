import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanNoteRequest } from '../lib/note-request.js';
import { fileAction, MAX_FILE } from '../lib/files.js';
import { shatter, SHAPES, COUNT } from '../lib/shards.js';

test('only tags and a short caption can reach the online writer', () => {
  const ok = { occasion: 'eid', tags: ['food'], caption: 'Dinner' };
  assert.deepEqual(cleanNoteRequest(ok), ok);
  for (const bad of [{ ...ok, image: 'x' }, { ...ok, tags: ['data:image/png;base64,AAA'] }, { ...ok, caption: 'x'.repeat(81) }, { ...ok, caption: 'https://a.b/p.jpg' }, { ...ok, occasion: 'nope' }, null])
    assert.equal(cleanNoteRequest(bad), null);
});

const ctx = (over = {}) => {
  const log = [];
  return { log, coupleId: 'c1', userId: 'me', newId: () => 'id', used: async () => 0,
    storage: { putUrl: async () => 'put', getUrl: async (p) => 'get:' + p, size: async () => 10, remove: async (p) => log.push(p) },
    mine: { memories: async () => [{ id: '1', path: 'c1/media/a.jpg', author: 'them' }], songs: async () => [], addMemory: async (r) => { log.push(r); }, saveSong: async () => undefined, removeMemory: async () => {} }, ...over };
};
test('file limits and ownership', async () => {
  await assert.rejects(fileAction({ action: 'upload', type: 'video/mp4', size: MAX_FILE + 1 }, ctx()), /200 MB/);
  await assert.rejects(fileAction({ action: 'upload', type: 'video/mp4', size: 100 }, ctx({ used: async () => 3 * 1024 ** 3 })), /full/);
  await assert.rejects(fileAction({ action: 'upload', type: 'text/html', size: 10 }, ctx()), /JPG/);
  await assert.rejects(fileAction({ action: 'confirm', path: 'other/media/a.jpg' }, ctx()), /belong/);
  await assert.rejects(fileAction({ action: 'delete', id: '1' }, ctx()), /Only the person/);
  assert.deepEqual((await fileAction({ action: 'links', paths: ['c1/media/sealed.jpg'] }, ctx())).urls, { 'c1/media/a.jpg': 'get:c1/media/a.jpg' });
  const c = ctx();
  await fileAction({ action: 'confirm', path: 'c1/media/b.mp4', fields: { caption: 'x', bytes: 0, couple_id: 'evil' } }, c);
  assert.equal(c.log[0].bytes, 10); assert.equal(c.log[0].couple_id, 'c1'); assert.equal(c.log[0].media, 'video');
});
test('every emblem breaks into the same number of pieces', () => {
  for (const k of Object.keys(SHAPES)) {
    const t = shatter(k);
    assert.equal(t.length, COUNT, k);
    assert.ok(t.flat(2).every((v) => v >= 0 && v <= 100), k);
  }
});
