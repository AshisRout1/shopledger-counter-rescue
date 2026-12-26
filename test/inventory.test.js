const test = require('node:test');
const assert = require('node:assert/strict');

const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

test('inventory check allows a sale of all currently sellable stock', function () {
  const products = [{ id: 1, name: 'Rice', stock: 7, reserved: 2 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 5 }]), { ok: true });
});

test('inventory check aggregates duplicate product lines before accepting an order', function () {
  const products = [{ id: 1, name: 'Rice', stock: 10, reserved: 2 }];

  const result = inventory.check(products, [
    { id: 1, qty: 5 },
    { id: 1, qty: 4 }
  ]);

  assert.equal(result.ok, false);
  assert.match(result.msg, /Rice is out of stock/);
});

test('inventory release restores physical stock from order item ids and preserves reservations', function () {
  const products = [{ id: 5, name: 'Groundnut Oil', stock: 3, reserved: 1 }];

  inventory.release(products, [{ id: 5, qty: 2 }]);

  assert.equal(products[0].stock, 5);
  assert.equal(products[0].reserved, 1);
});

test('cancelling a Khata order restores stock and reverses its debit once', function () {
  const db = {
    products: [{ id: 5, name: 'Groundnut Oil', stock: 3, reserved: 1 }],
    customers: [{
      id: 7,
      name: 'Kirana Customer',
      openingBalance: 0,
      totalBilled: 100,
      totalSettled: 0,
      creditLimit: 1000
    }],
    orders: [{
      id: 1004,
      status: 'completed',
      paymentMode: 'khata',
      customerId: 7,
      total: 100,
      items: [{ id: 5, name: 'Groundnut Oil', price: 50, qty: 2 }]
    }]
  };

  const first = orders.cancel(db, 1004, 'Stock correction');
  assert.equal(first.ok, true);
  assert.equal(db.products[0].stock, 5);
  assert.equal(db.products[0].reserved, 1);
  assert.equal(db.customers[0].totalBilled, 0);

  const second = orders.cancel(db, 1004, 'Duplicate request');
  assert.equal(second.ok, false);
  assert.equal(db.products[0].stock, 5);
  assert.equal(db.customers[0].totalBilled, 0);
});
