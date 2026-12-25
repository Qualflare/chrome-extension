import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/lib/metrics.js';

const { QF } = globalThis;

test('failed, error, timeout and aborted tests all count as failing', () => {
  assert.equal(QF.failingCount({ failedCount: 1, errorCount: 2, timeoutCount: 3, abortedCount: 4 }), 10);
});

test('the total falls back to the sum of the outcomes', () => {
  assert.equal(QF.total({ passedCount: 3, failedCount: 1, skippedCount: 2 }), 6);
  assert.equal(QF.total({ totalCount: 9, passedCount: 3 }), 9);
});

test('the pass rate leaves skipped tests out', () => {
  assert.equal(QF.passRate({ totalCount: 10, passedCount: 4, skippedCount: 2 }), 0.5);
  assert.equal(QF.passRate({}), 0);
});

test('launches of one commit are added up, ignoring missing values', () => {
  const sum = QF.aggregate([{ totalCount: 2, passedCount: 2, flakyCount: 1 }, { totalCount: 3, failedCount: 3, passedCount: null }]);
  assert.equal(sum.totalCount, 5);
  assert.equal(sum.passedCount, 2);
  assert.equal(sum.failedCount, 3);
  assert.equal(sum.flakyCount, 1);
  assert.equal(sum.launchCount, 2);
});

test('the worst outcome decides the status', () => {
  assert.equal(QF.overallStatus({ passedCount: 5, errorCount: 1 }), 'failed');
  assert.equal(QF.overallStatus({ passedCount: 5, skippedCount: 1 }), 'passed');
  assert.equal(QF.overallStatus({ skippedCount: 1 }), 'skipped');
  assert.equal(QF.overallStatus({}), 'pending');
});
