import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE_PRICE, STEPS, FILL_TOPS, CLIPS, totalFor, buildOrder, OrderError } from '../recipe.js';

const ALL = STEPS.map(s => s.key);

test('recipe shape', () => {
  assert.equal(STEPS.length, 7);
  assert.equal(CLIPS.length, 7);
  assert.equal(FILL_TOPS.length, 8);
});

test('running totals match the menu', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(totalFor), [3.5, 4.7, 6.1, 7.2, 7.8, 9, 9.8, 10.5]);
  assert.equal(totalFor(0), BASE_PRICE);
});

test('buildOrder prices a full parfait and one without the crunch', () => {
  const full = buildOrder(ALL);
  assert.equal(full.total, 10.5);
  assert.equal(full.skippedCrunch, false);
  assert.equal(full.layers.length, 7);
  const noCrunch = buildOrder(ALL.slice(0, 6));
  assert.equal(noCrunch.total, 9.8);
  assert.equal(noCrunch.skippedCrunch, true);
});

test('buildOrder rejects anything that is not the recipe', () => {
  for (const bad of [undefined, 'granola', [], [...ALL, 'granola'],
    ['yogurt', 'granola', ...ALL.slice(2)], [...ALL.slice(0, 6), 'sprinkles']]) {
    assert.throws(() => buildOrder(bad), OrderError, JSON.stringify(bad));
  }
});
