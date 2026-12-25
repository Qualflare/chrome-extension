import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { accessOf, differences } from '../scripts/check-manifest.js';

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const expected = read('../scripts/manifest-access.json');
const manifest = read('../manifest.json');

test('the manifest asks for exactly the expected access', () => {
  assert.deepEqual(differences(accessOf(manifest), expected), []);
});

test('any added or removed access is reported', () => {
  const grown = structuredClone(manifest);
  grown.permissions.push('tabs');
  grown.host_permissions = [];
  grown.content_scripts.push({ matches: ['<all_urls>'] });
  grown.optional_permissions = ['cookies'];
  assert.deepEqual(differences(accessOf(grown), expected), [
    'permissions: added "tabs"',
    'optional_permissions: added "cookies"',
    'host_permissions: removed "https://api.qualflare.com/*"',
    'content_script_matches: added "<all_urls>"',
  ]);
});
