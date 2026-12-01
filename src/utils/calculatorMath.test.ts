import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateWeightPrice,
  calculateBudgetWeight,
  calculateUnitComparison,
  convertWeightUnits,
  calculateReceiptTotals,
} from './calculatorMath';

test('calculateWeightPrice computes exact price from price/kg and grams', () => {
  assert.equal(calculateWeightPrice(40, 500), 20);
  assert.equal(calculateWeightPrice(120, 250), 30);
  assert.equal(calculateWeightPrice(0, 500), 0);
  assert.equal(calculateWeightPrice(40, -10), 0);
});

test('calculateBudgetWeight converts budget and price/kg into kg and grams', () => {
  const res = calculateBudgetWeight(80, 100);
  assert.equal(res.totalGrams, 1250);
  assert.equal(res.kg, 1);
  assert.equal(res.grams, 250);

  const empty = calculateBudgetWeight(0, 100);
  assert.equal(empty.totalGrams, 0);
  assert.equal(empty.kg, 0);
  assert.equal(empty.grams, 0);
});

test('calculateUnitComparison identifies better value deal and savings', () => {
  const res = calculateUnitComparison(
    { price: 140, grams: 750 },
    { price: 200, grams: 1200 }
  );
  assert.equal(res.winner, 'B');
  assert.ok(Math.abs((res.pricePerKgA ?? 0) - 186.6667) < 0.01);
  assert.ok(Math.abs((res.pricePerKgB ?? 0) - 166.6667) < 0.01);
  assert.ok(Math.abs(res.savingsPerKg - 20) < 0.01);
  assert.ok(res.savingsPercent > 10 && res.savingsPercent < 11);

  const tie = calculateUnitComparison(
    { price: 50, grams: 500 },
    { price: 100, grams: 1000 }
  );
  assert.equal(tie.winner, 'tie');
});

test('convertWeightUnits accurately converts across kg, g, lb, oz, and mon', () => {
  const fromKg = convertWeightUnits(1, 'kg');
  assert.equal(fromKg.kg, 1);
  assert.equal(fromKg.g, 1000);
  assert.equal(fromKg.mg, 1000000);
  assert.ok(Math.abs(fromKg.lb - 2.20462) < 0.001);
  assert.ok(Math.abs(fromKg.oz - 35.27396) < 0.001);
  assert.equal(fromKg.mon, 0.025);

  const zero = convertWeightUnits(-5, 'kg');
  assert.equal(zero.g, 0);
});

test('calculateReceiptTotals computes percent and fixed discounts safely', () => {
  const items = [
    { id: '1', name: 'Potato', pricePerKg: 40, weightGrams: 500, totalPrice: 20, timestamp: '10:00' },
    { id: '2', name: 'Tomato', pricePerKg: 100, weightGrams: 1000, totalPrice: 100, timestamp: '10:01' },
  ];

  const pct = calculateReceiptTotals(items, 10, 'percent');
  assert.equal(pct.subtotal, 120);
  assert.equal(pct.discountAmount, 12);
  assert.equal(pct.grandTotal, 108);
  assert.equal(pct.totalWeightGrams, 1500);

  const clamped = calculateReceiptTotals(items, 500, 'fixed');
  assert.equal(clamped.discountAmount, 120);
  assert.equal(clamped.grandTotal, 0);
});
