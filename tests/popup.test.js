import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../src/popup.html', import.meta.url), 'utf8');

test('the token field hides what is typed', () => {
  const field = html.match(/<input id="token"[^>]*>/)[0];
  assert.match(field, /type="password"/);
});
