import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectLaunches } from '../src/lib/select.js';

const launch = (branch, commit, createdAt) => ({ branch, commit, createdAt });

test('only launches of exactly this branch count', () => {
  const list = [launch('feature/a-2', 'aaa', '2026-01-02'), launch('main', 'bbb', '2026-01-03')];
  assert.deepEqual(selectLaunches(list, 'feature/a', null), { launches: [], commit: null });
});

test('launches of the PR head commit win over newer ones', () => {
  const head = launch('f', 'abc1234', '2026-01-01');
  const newer = launch('f', 'def5678', '2026-01-02');
  const got = selectLaunches([newer, head], 'f', 'abc1234ffff');
  assert.deepEqual(got, { launches: [head], commit: 'abc1234' });
});

test('without a head match, every launch of the newest commit is chosen', () => {
  const old = launch('f', 'aaa', '2026-01-01');
  const one = launch('f', 'bbb', '2026-01-03');
  const two = launch('f', 'bbb', '2026-01-02');
  const got = selectLaunches([old, two, one], 'f', 'zzz');
  assert.deepEqual(got, { launches: [one, two], commit: 'bbb' });
});

test('when the newest launch has no commit, only that one is chosen', () => {
  const older = launch('f', 'aaa', '2026-01-01');
  const newest = { branch: 'f', startedAt: '2026-01-02' };
  assert.deepEqual(selectLaunches([older, newest], 'f', null), { launches: [newest], commit: null });
});
