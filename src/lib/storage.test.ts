import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSampleMonthData,
  calculateMonthSummary,
  PILLARS,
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
