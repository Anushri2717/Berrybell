import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS, priceOf, minPrice, fullPrice, stackLayers, buildOrder, OrderError, JAR } from '../products.js';

const P = PRODUCTS[0];
const ALL = P.steps.map(s => s.key);

test('the menu is the strawberry parfait, a complete template', () => {
  assert.deepEqual(PRODUCTS.map(p => p.slug), ['strawberry-parfait']);
  for (const f of ['name', 'noun', 'category', 'blurb', 'vessel', 'theme', 'media', 'mask']) assert.ok(P[f], f);
  assert.equal(P.fills.length, P.steps.length + 1);
  assert.equal(P.media.clips.length, P.steps.length);
  const keys = new Set();
  for (const s of P.steps) {
    assert.ok(!keys.has(s.key), `duplicate key ${s.key}`);
    keys.add(s.key);
    for (const f of ['bar', 'name', 'spec', 'btn', 'word', 'wordColor', 'dot', 'icon', 'color']) assert.ok(s[f], `${s.key}.${f}`);
    assert.ok(s.add > 0 && s.h > 0);
    assert.ok(s.y > 10 && s.y < 85, `${s.key}.y`);
  }
});

test('anatomy labels never overlap', () => {
  const ys = P.steps.map(s => s.y);
  ys.slice(1).forEach((y, i) => assert.ok(ys[i] - y >= 5, `rows ${i} and ${i + 1} are ${ys[i] - y}% apart`));
});

test('drawn layers rest on whatever is actually in the jar', () => {
  const full = stackLayers(P, ALL);
  assert.equal(full[0].from, JAR.bottom);
  full.slice(1).forEach((s, i) => assert.equal(s.from, full[i].level));
  assert.ok(full.at(-1).level > 120, 'stays on the stage');
  // skip the yogurt: the compote sits straight on the granola
  const noYogurt = stackLayers(P, ALL.filter(k => k !== 'yogurt'));
  assert.equal(noYogurt[1].key, 'compote');
  assert.equal(noYogurt[1].from, full[0].level);
  assert.ok(noYogurt.at(-1).fill > full.at(-1).fill, 'the ml scale reads lower');
});

test('any layers, in recipe order, priced on the server side', () => {
  assert.equal(buildOrder(ALL).total, fullPrice(P));
  const some = buildOrder(['granola', 'compote', 'berries']);
  assert.equal(some.total, 6.6);
  assert.equal(some.total, priceOf(P, ['granola', 'compote', 'berries']));
  assert.deepEqual(some.skipped, ['yogurt', 'honey', 'cloud', 'crunch']);
  assert.equal(some.skippedCrunch, true);
  assert.equal(buildOrder(['honey']).total, minPrice(P));
});

test('orders that are not a parfait are rejected', () => {
  assert.throws(() => buildOrder([]), /at least one layer/);
  assert.throws(() => buildOrder(['compote', 'granola']), /recipe order/);
  assert.throws(() => buildOrder(['granola', 'granola']), /recipe order/);
  assert.throws(() => buildOrder(['granola', 'sprinkles']), /Unknown layer/);
  assert.throws(() => buildOrder(ALL, 'mango-sunrise'), /Unknown product/);
  assert.throws(() => buildOrder('granola'), OrderError);
});
