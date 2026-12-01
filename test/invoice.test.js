var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function assertFigures(order, expectedInvoice, expectedCheckout) {
  var printed = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual({
    subtotal: printed.subtotal,
    discount: printed.discount,
    tax: printed.tax,
    cgst: printed.cgst,
    sgst: printed.sgst,
    total: printed.total,
    lines: printed.rows.map(function (row) {
      return [row.gstPercent, row.lineTax];
    })
  }, expectedInvoice);

  assert.deepEqual({
    subtotal: billed.subtotal,
    discount: billed.discount,
    tax: billed.tax,
    total: billed.total,
    lines: billed.lines.map(function (line) {
      return [line.gstPercent, line.tax];
    })
  }, expectedCheckout);
}

test('CURRENT BEHAVIOUR: #1001 prints the 5% and 12% HSN slabs', function () {
  // These lines have HSN codes and leave gstRate unset, like new checkout lines.
  var order = {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Rice', price: 100, qty: 2, hsn: '1006' },
      { name: 'Ghee', price: 150, qty: 2, hsn: '0405' }
    ]
  };

  assertFigures(order, {
    subtotal: 500, discount: 0, tax: 46, cgst: 23, sgst: 23, total: 546,
    lines: [[5, 10], [12, 36]]
  }, {
    subtotal: 500, discount: 0, tax: 46, total: 546,
    lines: [[5, 10], [12, 36]]
  });
});

test('CURRENT BEHAVIOUR: #1002 applies SAVE10 before invoice GST', function () {
  var order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [{ name: 'Tea', price: 250, qty: 2, hsn: '0902', gstRate: 18 }]
  };

  assertFigures(order, {
    subtotal: 500, discount: 50, tax: 81, cgst: 40.50, sgst: 40.50, total: 531,
    lines: [[18, 81]]
  }, {
    subtotal: 500, discount: 50, tax: 81, total: 531,
    lines: [[18, 81]]
  });
});

test('CURRENT BEHAVIOUR: #1004 invoice honors the SAVE10 cap', function () {
  var order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [{ name: 'Coffee', price: 560, qty: 4, hsn: '0901' }]
  };

  assertFigures(order, {
    subtotal: 2240, discount: 150, tax: 376.20, cgst: 188.10, sgst: 188.10,
    total: 2466.20, lines: [[18, 376.20]]
  }, {
    subtotal: 2240, discount: 150, tax: 376.20, total: 2466.20,
    lines: [[18, 376.20]]
  });
});

test('CURRENT BEHAVIOUR: #1008 matches checkout for 18% items without a coupon', function () {
  var order = {
    id: 1008,
    coupon: '',
    items: [
      { name: 'Tea', price: 100, qty: 2, hsn: '0902' },
      { name: 'Coffee', price: 150, qty: 2, hsn: '0901' }
    ]
  };

  assertFigures(order, {
    subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590,
    lines: [[18, 36], [18, 54]]
  }, {
    subtotal: 500, discount: 0, tax: 90, total: 590,
    lines: [[18, 36], [18, 54]]
  });
});

test('invoice matches checkout for mixed GST slabs and a capped coupon', function () {
  var order = {
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 560, qty: 2, hsn: '1006' },
      { name: 'Ghee', price: 1120, qty: 1, hsn: '0405' }
    ]
  };
  var billed = pricing.computeTotals(order.items, order.coupon);
  var printed = invoice.computeInvoiceFigures(order);

  assert.equal(billed.discount, 150);
  assert.deepEqual({
    subtotal: printed.subtotal,
    discount: printed.discount,
    tax: printed.tax,
    cgst: printed.cgst,
    sgst: printed.sgst,
    total: printed.total,
    lines: printed.rows.map(function (row) {
      return [row.hsn, row.gstPercent, row.lineTax];
    })
  }, {
    subtotal: billed.subtotal,
    discount: billed.discount,
    tax: billed.tax,
    cgst: billed.cgst,
    sgst: billed.sgst,
    total: billed.total,
    lines: billed.lines.map(function (line) {
      return [line.hsn, line.gstPercent, line.tax];
    })
  });
});
