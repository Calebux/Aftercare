import test from 'node:test';
import assert from 'node:assert/strict';
import { passHatK, reliabilityTable } from '../eval/reliability.js';

test('pass^k rewards cases that pass every trial, not a high pooled rate', () => {
  const cases = [{ id: 'steady', passed: 3, trials: 3 }, { id: 'flaky', passed: 2, trials: 3 }];
  assert.ok(Math.abs(passHatK(cases, 1) - 5 / 6) < 1e-9);
  assert.ok(Math.abs(passHatK(cases, 2) - 2 / 3) < 1e-9);
  assert.equal(passHatK(cases, 3), 0.5);
  assert.equal(passHatK([{ id: 'never', passed: 0, trials: 3 }], 2), 0);
});

test('pass^k refuses a k the recorded trials cannot support', () => {
  const cases = [{ id: 'a', passed: 3, trials: 3 }];
  for (const k of [0, 1.5, 4]) assert.throws(() => passHatK(cases, k));
  assert.throws(() => passHatK([], 1));
});

test('the reliability table reports the committed holdout results', () => {
  const table = reliabilityTable(['eval/holdout-v1', 'eval/holdout-v2', 'eval/holdout-v3']);
  assert.match(table, /holdout-v1 \| 10\/12/);
  assert.match(table, /holdout-v2 \| 15\/15 \| 1\.00 \| 1\.00 \| 1\.00 \| none/);
  assert.match(table, /holdout-v3 \| 17\/18 .*contradicting-correction \(2\/3\)/);
});
