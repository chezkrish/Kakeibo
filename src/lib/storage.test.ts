import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSampleMonthData,
  calculateMonthSummary,
  copyPlanItems,
  createEmptyMonthRecord,
  formatAmountInput,
  formatMoney,
  getNormalizedSavingsItems,
  hasMonthlyPlanData,
  movePlanItemByOffset,
  parseAmountInput,
  PILLARS,
  reorderPlanItems,
} from './storage';

test('all Kakebo pillars use non-red hex accents', () => {
  for (const pillar of PILLARS) {
    assert.match(pillar.accentHex, /^#[0-9A-F]{6}$/i);
    const r = parseInt(pillar.accentHex.slice(1, 3), 16);
    const g = parseInt(pillar.accentHex.slice(3, 5), 16);
    const b = parseInt(pillar.accentHex.slice(5, 7), 16);
    // Ensure red channel is never dominant over green/blue in red-hue territory
    assert.ok(
      !(r > 160 && g < 100 && b < 100),
      `Pillar ${pillar.id} accent ${pillar.accentHex} should not be a red shade`,
    );
  }
});

test('calculateMonthSummary computes available spend and remaining balance accurately', () => {
  const sample = buildSampleMonthData('2026-12');
  const summary = calculateMonthSummary(sample.monthRecord, sample.expenses);

  assert.equal(summary.totalIncome, sample.monthRecord.income);
  assert.ok(summary.availableSpend > 0);
  assert.equal(
    Math.round((summary.availableSpend - summary.totalSpent) * 100) / 100,
    summary.remainingBalance,
  );
});

test('copyPlanItems clones items with fresh IDs and supports replace and append-missing', () => {
  const source = [
    { id: 'fix_1', label: 'Apartment Rent', amount: 1450 },
    { id: 'fix_2', label: 'Fiber Internet', amount: 70 },
  ];
  const existing = [
    { id: 'fix_old', label: 'apartment rent', amount: 1500 },
  ];

  const replaced = copyPlanItems(source, existing, 'fix', 'replace');
  assert.equal(replaced.addedCount, 2);
  assert.equal(replaced.items.length, 2);
  assert.notEqual(replaced.items[0].id, 'fix_1');
  assert.equal(replaced.items[0].amount, 1450);

  const appended = copyPlanItems(source, existing, 'fix', 'append-missing');
  assert.equal(appended.addedCount, 1);
  assert.equal(appended.items.length, 2);
  assert.equal(appended.items[0].amount, 1500);
  assert.equal(appended.items[1].label, 'Fiber Internet');
});

test('getNormalizedSavingsItems supports legacy single savingsGoal for copying', () => {
  const legacyMonth = createEmptyMonthRecord('2026-11');
  legacyMonth.savingsItems = undefined;
  legacyMonth.savingsGoal = 500;

  const items = getNormalizedSavingsItems(legacyMonth);
  assert.equal(items.length, 1);
  assert.equal(items[0].amount, 500);
});

test('reorderPlanItems moves an item to target position without mutating source', () => {
  const items = [
    { id: 'a', label: 'First', amount: 10 },
    { id: 'b', label: 'Second', amount: 20 },
    { id: 'c', label: 'Third', amount: 30 },
  ];

  const movedUp = reorderPlanItems(items, 'c', 'a');
  assert.deepEqual(
    movedUp.map((i) => i.id),
    ['c', 'a', 'b'],
  );
  assert.deepEqual(
    items.map((i) => i.id),
    ['a', 'b', 'c'],
  );

  const movedDown = reorderPlanItems(items, 'a', 'c');
  assert.deepEqual(
    movedDown.map((i) => i.id),
    ['b', 'c', 'a'],
  );
});

test('movePlanItemByOffset shifts items within bounds', () => {
  const items = [
    { id: 'a', label: 'First', amount: 10 },
    { id: 'b', label: 'Second', amount: 20 },
  ];

  assert.deepEqual(
    movePlanItemByOffset(items, 'a', -1).map((i) => i.id),
    ['a', 'b'],
  );
  assert.deepEqual(
    movePlanItemByOffset(items, 'a', 1).map((i) => i.id),
    ['b', 'a'],
  );
  assert.deepEqual(
    movePlanItemByOffset(items, 'b', -1).map((i) => i.id),
    ['b', 'a'],
  );
});

test('formatMoney applies Indian numbering system commas for INR across thousands, lakhs, and crores', () => {
  assert.equal(formatMoney(1500, 'INR'), '₹1,500.00');
  assert.equal(formatMoney(100000, 'INR'), '₹1,00,000.00');
  assert.equal(formatMoney(1234567.89, 'INR'), '₹12,34,567.89');
  assert.equal(formatMoney(10000000, 'INR'), '₹1,00,00,000.00');
  assert.equal(formatMoney(-250000, 'INR'), '-₹2,50,000.00');
  assert.equal(formatMoney(1234567.89, 'USD'), '$1,234,567.89');
});

test('formatAmountInput and parseAmountInput handle Indian grouped numbers', () => {
  assert.equal(formatAmountInput(150000, 'INR'), '1,50,000');
  assert.equal(formatAmountInput(1234567.5, 'INR'), '12,34,567.50');
  assert.equal(formatAmountInput(150000, 'USD'), '150,000');
  assert.equal(parseAmountInput('1,50,000'), 150000);
  assert.equal(parseAmountInput('12,34,567.89'), 1234567.89);
});

test('hasMonthlyPlanData detects income, fixed expenses, savings items, and legacy goal', () => {
  const empty = createEmptyMonthRecord('2026-12');
  empty.reflection.qAvailable = 'Just a note';
  assert.equal(hasMonthlyPlanData(empty), false);

  const withIncome = { ...empty, income: 50000 };
  assert.equal(hasMonthlyPlanData(withIncome), true);

  const withFixed = {
    ...empty,
    fixedExpenses: [{ id: 'f1', label: 'Rent', amount: 0 }],
  };
  assert.equal(hasMonthlyPlanData(withFixed), true);

  const withSavings = {
    ...empty,
    savingsItems: [{ id: 's1', label: 'Emergency', amount: 1000 }],
  };
  assert.equal(hasMonthlyPlanData(withSavings), true);

  const withLegacySavings = {
    ...empty,
    savingsItems: undefined,
    savingsGoal: 250,
  };
  assert.equal(hasMonthlyPlanData(withLegacySavings), true);
});
