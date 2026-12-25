import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { getMappings, saveMappings } from '../src/lib/storage.js';

// A stand-in for one chrome.storage area.
function area(initial = {}) {
  const data = structuredClone(initial);
  return {
    data,
    async get(key) { return key in data ? { [key]: structuredClone(data[key]) } : {}; },
    async set(items) { Object.assign(data, structuredClone(items)); },
    async remove(key) { delete data[key]; },
  };
}

function useStorage({ local = {}, sync = {} } = {}) {
  globalThis.chrome = { storage: { local: area(local), sync: area(sync) } };
  return globalThis.chrome.storage;
}

const a = { mode: 'token', token: 'example-a' };
const b = { mode: 'public', slug: 'b' };

beforeEach(() => useStorage());

test('no links yet', async () => {
  assert.deepEqual(await getMappings(), {});
});

test('synced links move to this computer and the synced copy is removed', async () => {
  const s = useStorage({ sync: { mappings: { 'o/a': a, 'o/b': b } } });
  assert.deepEqual(await getMappings(), { 'o/a': a, 'o/b': b });
  assert.deepEqual(s.local.data.mappings, { 'o/a': a, 'o/b': b });
  assert.equal('mappings' in s.sync.data, false);
});

test('a link already on this computer wins over the synced one', async () => {
  useStorage({ local: { mappings: { 'o/a': a } }, sync: { mappings: { 'o/a': b, 'o/b': b } } });
  assert.deepEqual(await getMappings(), { 'o/a': a, 'o/b': b });
});

test('the move happens once: what an older version syncs later is left alone', async () => {
  const s = useStorage({ sync: { mappings: { 'o/a': a } } });
  await getMappings();
  await s.sync.set({ mappings: { 'o/b': b } });
  assert.deepEqual(await getMappings(), { 'o/a': a });
  assert.deepEqual(s.sync.data.mappings, { 'o/b': b });
});

test('synced links that arrive after the first read are still moved', async () => {
  const s = useStorage();
  await getMappings();
  await s.sync.set({ mappings: { 'o/a': a } });
  assert.deepEqual(await getMappings(), { 'o/a': a });
});

test('a failed write keeps the synced copy and the move is tried again', async () => {
  const s = useStorage({ sync: { mappings: { 'o/a': a } } });
  const set = s.local.set;
  s.local.set = async () => { throw new Error('quota'); };
  await getMappings();
  assert.deepEqual(s.sync.data.mappings, { 'o/a': a });
  s.local.set = set;
  assert.deepEqual(await getMappings(), { 'o/a': a });
  assert.equal('mappings' in s.sync.data, false);
});

test('a failed removal is tried again', async () => {
  const s = useStorage({ sync: { mappings: { 'o/a': a } } });
  const remove = s.sync.remove;
  s.sync.remove = async () => { throw new Error('busy'); };
  assert.deepEqual(await getMappings(), { 'o/a': a });
  s.sync.remove = remove;
  await getMappings();
  assert.equal('mappings' in s.sync.data, false);
});

test('links are saved on this computer only', async () => {
  const s = useStorage();
  await saveMappings({ 'o/a': a });
  assert.deepEqual(s.local.data.mappings, { 'o/a': a });
  assert.deepEqual(s.sync.data, {});
});

test('only lib/storage.js touches synced storage', () => {
  const src = new URL('../src/', import.meta.url);
  const users = readdirSync(src, { recursive: true })
    .filter((f) => f.endsWith('.js') && readFileSync(new URL(f, src), 'utf8').includes('storage.sync'));
  assert.deepEqual(users, ['lib/storage.js']);
});
