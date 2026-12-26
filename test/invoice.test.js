const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function makeOrder(id, items, coupon) {
  return { id, items, coupon: coupon || '' };
}

function compare(order) {
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(order.items, order.coupon)
  };
}

test('CURRENT BEHAVIOUR: order #1001 uses the supplied 5% and 12% rates without a coupon', function () {
  const order = makeOrder(1001, [
    { name: 'Rice', sku: 'GRN-001', hsn: '1006', gstRate: 5, price: 100, qty: 2 },
    { name: 'Ghee', sku: 'DRY-001', hsn: '0405', gstRate: 12, price: 200, qty: 1 }
  ]);
  const result = compare(order);

  assert.deepEqual(
    { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, total: result.invoice.total },
    { subtotal: 400, discount: 0, tax: 34, total: 434 }
  );
  assert.deepEqual(result.invoice.rows.map(function (row) { return row.gstPercent; }), [5, 12]);
  assert.deepEqual(
    { subtotal: result.checkout.subtotal, discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { subtotal: 400, discount: 0, tax: 34, total: 434 }
  );
});

test('CURRENT BEHAVIOUR: order #1002 applies SAVE10 before GST using the checkout cap', function () {
  const order = makeOrder(1002, [
    { name: 'Tea', sku: 'BEV-001', hsn: '0902', gstRate: 18, price: 1000, qty: 1 }
  ], 'SAVE10');
  const result = compare(order);

  assert.deepEqual(
    { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, total: result.invoice.total },
    { subtotal: 1000, discount: 100, tax: 162, total: 1062 }
  );
  assert.deepEqual(
    { subtotal: result.checkout.subtotal, discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { subtotal: 1000, discount: 100, tax: 162, total: 1062 }
  );
});

test('CURRENT BEHAVIOUR: order #1004 applies the SAVE10 cap before HSN GST', function () {
  const order = makeOrder(1004, [
    { name: 'Ghee', sku: 'DRY-001', hsn: '0405', gstRate: 12, price: 1000, qty: 1 },
    { name: 'Rice', sku: 'GRN-001', hsn: '1006', gstRate: 5, price: 1240, qty: 1 }
  ], 'SAVE10');
  const result = compare(order);

  assert.deepEqual(
    { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, total: result.invoice.total },
    { subtotal: 2240, discount: 150, tax: 169.81, total: 2259.81 }
  );
  assert.deepEqual(
    { subtotal: result.checkout.subtotal, discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { subtotal: 2240, discount: 150, tax: 169.81, total: 2259.81 }
  );
});

test('CURRENT BEHAVIOUR: order #1008 uses 18% for all lines without a coupon', function () {
  const order = makeOrder(1008, [
    { name: 'Tea', sku: 'BEV-001', hsn: '0902', gstRate: 18, price: 500, qty: 2 },
    { name: 'Coffee', sku: 'BEV-002', hsn: '0901', gstRate: 18, price: 250, qty: 1 }
  ]);
  const result = compare(order);

  assert.deepEqual(
    { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, total: result.invoice.total },
    { subtotal: 1250, discount: 0, tax: 225, total: 1475 }
  );
  assert.deepEqual(result.invoice.rows.map(function (row) { return row.gstPercent; }), [18, 18]);
  assert.deepEqual(
    { subtotal: result.checkout.subtotal, discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { subtotal: 1250, discount: 0, tax: 225, total: 1475 }
  );
});

test('invoice matches checkout HSN GST and capped pre-tax discount for order #1004', function () {
  const order = makeOrder(1004, [
    { name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', hsn: '1508', price: 1120, qty: 2 }
  ], 'SAVE10');
  const result = compare(order);

  assert.deepEqual(
    { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, total: result.invoice.total },
    { subtotal: result.checkout.subtotal, discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total }
  );
  assert.equal(result.invoice.rows[0].gstPercent, result.checkout.lines[0].gstPercent);
  assert.equal(result.invoice.rows[0].lineTax, result.checkout.lines[0].tax);
});
