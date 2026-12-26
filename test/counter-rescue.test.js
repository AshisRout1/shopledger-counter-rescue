const test = require('node:test');
const assert = require('node:assert/strict');

const counterRescue = require('../public/js/counter-rescue');

function product(id, name, options) {
  return Object.assign({
    id,
    name,
    category: 'Staples & Grains',
    gstPercent: 5,
    price: 100,
    stock: 10,
    sellable: 10
  }, options || {});
}

test('escapeHtml keeps product text inert in the Counter Rescue panel', function () {
  assert.equal(
    counterRescue.escapeHtml('<img src=x onerror="alert(1)"> & tea'),
    '&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; tea'
  );
});

test('findCandidates keeps the GST slab, excludes the source, and accepts exact sellable quantity', function () {
  const source = product(1, 'Out of stock rice', { price: 85, sellable: 0 });
  const exactStock = product(2, 'Poha', { price: 48, stock: 35, sellable: 2 });
  const wrongSlab = product(3, 'Tea', { gstPercent: 18, sellable: 20 });
  const tooFew = product(4, 'Dal', { sellable: 1 });

  const choices = counterRescue.findCandidates(source, [source, exactStock, wrongSlab, tooFew], 2, {});

  assert.deepEqual(choices.map(function (item) { return item.id; }), [2]);
});

test('findCandidates accounts for units already in the draft cart', function () {
  const source = product(1, 'Out of stock rice', { sellable: 0 });
  const oneFree = product(2, 'Poha', { sellable: 2 });
  const enoughFree = product(3, 'Dal', { sellable: 4 });

  const choices = counterRescue.findCandidates(source, [oneFree, enoughFree], 2, { 2: 1 });

  assert.deepEqual(choices.map(function (item) { return item.id; }), [3]);
});

test('isEligibleCandidate rejects a stale choice when draft quantities use up its stock', function () {
  const source = product(1, 'Out of stock rice', { sellable: 0 });
  const candidate = product(2, 'Poha', { sellable: 3 });

  assert.equal(counterRescue.isEligibleCandidate(source, [candidate], 2, 2, {}), true);
  assert.equal(counterRescue.isEligibleCandidate(source, [candidate], 2, 2, { 2: 2 }), false);
});

test('findCandidates ranks same-category alternatives before closer prices in other categories', function () {
  const source = product(1, 'Jaggery', { price: 85 });
  const sameCategoryFar = product(2, 'Dal', { price: 165 });
  const sameCategoryNear = product(3, 'Poha', { price: 80 });
  const otherCategoryClosest = product(4, 'Oil', { category: 'Oils & Spices', price: 86 });

  const choices = counterRescue.findCandidates(source, [otherCategoryClosest, sameCategoryFar, sameCategoryNear], 1, {});

  assert.deepEqual(choices.map(function (item) { return item.id; }), [3, 2, 4]);
});

test('findCandidates returns no choices for a missing source or no eligible stock', function () {
  const source = product(1, 'Out of stock rice', { sellable: 0 });
  const wrongSlab = product(2, 'Tea', { gstPercent: 18 });

  assert.deepEqual(counterRescue.findCandidates(null, [wrongSlab], 1, {}), []);
  assert.deepEqual(counterRescue.findCandidates(source, [wrongSlab], 1, {}), []);
});

test('applySwap moves the requested quantity in a copied draft without changing the original', function () {
  const before = { 1: 2, 2: 1 };

  const after = counterRescue.applySwap(before, 1, 2, 2);

  assert.deepEqual(before, { 1: 2, 2: 1 });
  assert.deepEqual(after, { 1: 0, 2: 3 });
});
