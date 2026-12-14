import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  CURRENCIES,
  createId,
  formatMoney,
  formatMonthLabel,
  getNormalizedSavingsItems,
} from '../lib/storage';
import type {
  CurrencyCode,
  FixedExpenseItem,
  MonthRecord,
  MonthSummary,
  SavingsGoalItem,
  WorkspaceView,
} from '../types/kakebo';

interface MonthlyPlanViewProps {
  monthKey: string;
  currency: CurrencyCode;
  monthRecord: MonthRecord;
  summary: MonthSummary;
  onUpdateMonth: (updated: MonthRecord) => void;
  onNavigate: (view: WorkspaceView) => void;
}

function sumAmounts(items: Array<{ amount: number }>): number {
  return Math.round(
    items.reduce((sum, item) => sum + Math.max(0, Number(item.amount) || 0), 0) * 100,
  ) / 100;
}

export function MonthlyPlanView({
  monthKey,
  currency,
  monthRecord,
  summary,
  onUpdateMonth,
  onNavigate,
}: MonthlyPlanViewProps) {
  const [newFixedLabel, setNewFixedLabel] = useState('');
  const [newFixedAmount, setNewFixedAmount] = useState('');
  const [newSavingsLabel, setNewSavingsLabel] = useState('');
  const [newSavingsAmount, setNewSavingsAmount] = useState('');

  const symbol = CURRENCIES[currency]?.symbol ?? '$';
  const savingsItems = getNormalizedSavingsItems(monthRecord);

  const updateIncome = (val: string) => {
    const num = Number(val);
    onUpdateMonth({
      ...monthRecord,
      income: Number.isFinite(num) && num >= 0 ? num : 0,
      updatedAt: new Date().toISOString(),
    });
  };

  const commitSavingsItems = (nextItems: SavingsGoalItem[]) => {
    onUpdateMonth({
      ...monthRecord,
      savingsItems: nextItems,
      savingsGoal: sumAmounts(nextItems),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddSavingsItem = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newSavingsLabel.trim();
    const amt = Number(newSavingsAmount);
    if (!label || !Number.isFinite(amt) || amt <= 0) return;

    const nextItem: SavingsGoalItem = {
      id: createId('sav'),
      label,
      amount: Math.round(amt * 100) / 100,
    };

    commitSavingsItems([...savingsItems, nextItem]);
    setNewSavingsLabel('');
    setNewSavingsAmount('');
  };

  const handleUpdateSavingsAmount = (id: string, val: string) => {
    const num = Number(val);
    commitSavingsItems(
      savingsItems.map((item) =>
        item.id === id
          ? { ...item, amount: Number.isFinite(num) && num >= 0 ? num : 0 }
          : item,
      ),
    );
  };

  const handleRemoveSavingsItem = (id: string) => {
    commitSavingsItems(savingsItems.filter((item) => item.id !== id));
  };

  const addCommonSavingsPresets = () => {
    const presets: SavingsGoalItem[] = [
      { id: createId('sav'), label: 'Emergency Reserve', amount: 0 },
      { id: createId('sav'), label: 'Long-Term Investments', amount: 0 },
      { id: createId('sav'), label: 'Travel & Experiences', amount: 0 },
      { id: createId('sav'), label: 'Annual Sinking Fund', amount: 0 },
    ];
    commitSavingsItems([...savingsItems, ...presets]);
  };

  const handleAddFixed = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newFixedLabel.trim();
    const amt = Number(newFixedAmount);
    if (!label || !Number.isFinite(amt) || amt <= 0) return;

    const nextItem: FixedExpenseItem = {
      id: createId('fix'),
      label,
      amount: Math.round(amt * 100) / 100,
    };

    onUpdateMonth({
      ...monthRecord,
      fixedExpenses: [...monthRecord.fixedExpenses, nextItem],
      updatedAt: new Date().toISOString(),
    });

    setNewFixedLabel('');
    setNewFixedAmount('');
  };

  const handleUpdateFixedAmount = (id: string, val: string) => {
    const num = Number(val);
    onUpdateMonth({
      ...monthRecord,
      fixedExpenses: monthRecord.fixedExpenses.map((item) =>
        item.id === id
          ? { ...item, amount: Number.isFinite(num) && num >= 0 ? num : 0 }
          : item,
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleRemoveFixed = (id: string) => {
    onUpdateMonth({
      ...monthRecord,
      fixedExpenses: monthRecord.fixedExpenses.filter((item) => item.id !== id),
      updatedAt: new Date().toISOString(),
    });
  };

  const addCommonFixedPresets = () => {
    const presets: FixedExpenseItem[] = [
      { id: createId('fix'), label: 'Housing / Rent', amount: 0 },
      { id: createId('fix'), label: 'Utilities & Internet', amount: 0 },
      { id: createId('fix'), label: 'Phone & Subscriptions', amount: 0 },
      { id: createId('fix'), label: 'Transit / Commute', amount: 0 },
    ];
    onUpdateMonth({
      ...monthRecord,
      fixedExpenses: [...monthRecord.fixedExpenses, ...presets],
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="pb-6 border-b border-[#DED6C6] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#6B6459] mb-1">
            Step 1 of 4 · Beginning of Month Ritual
          </p>
          <h1 className="font-serif text-4xl font-semibold text-[#1C1917] text-balance">
            Monthly Opening Plan — {formatMonthLabel(monthKey)}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('ledger')}
          className="text-sm font-medium text-[#1C1917] underline decoration-[#B83B28] underline-offset-4 hover:text-[#B83B28] cursor-pointer self-start sm:self-auto"
        >
          Return to Daily Ledger →
        </button>
      </section>

      {/* Kakebo Core Equation Banner */}
      <section className="border border-[#DED6C6] bg-white rounded-md p-6">
        <p className="text-xs uppercase tracking-widest text-[#6B6459] mb-4">
          The Kakebo Equation
        </p>
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4 items-center">
          <div className="md:col-span-1">
            <span className="block text-xs text-[#6B6459]">Income</span>
            <span className="font-mono tabular-nums text-xl font-medium text-[#1C1917]">
              {formatMoney(summary.totalIncome, currency)}
            </span>
          </div>
          <div className="hidden md:block text-center font-mono text-[#6B6459]">−</div>
          <div className="md:col-span-1">
            <span className="block text-xs text-[#6B6459]">Fixed Costs</span>
            <span className="font-mono tabular-nums text-xl font-medium text-[#1C1917]">
              {formatMoney(summary.totalFixed, currency)}
            </span>
          </div>
          <div className="hidden md:block text-center font-mono text-[#6B6459]">−</div>
          <div className="md:col-span-1">
            <span className="block text-xs text-[#6B6459]">Savings Goal</span>
            <span className="font-mono tabular-nums text-xl font-medium text-[#2C5E43]">
              {formatMoney(summary.savingsGoal, currency)}
            </span>
          </div>
          <div className="hidden md:block text-center font-mono text-[#6B6459]">=</div>
          <div className="md:col-span-2 p-4 bg-[#F3EDE0]/70 border border-[#DED6C6] rounded">
            <span className="block text-xs text-[#6B6459]">
              Available for 4 Pillars
            </span>
            <span
              className={`font-mono tabular-nums text-2xl font-semibold ${
                summary.availableSpend < 0 ? 'text-[#B83B28]' : 'text-[#1C1917]'
              }`}
            >
              {formatMoney(summary.availableSpend, currency)}
            </span>
            <span className="block text-xs text-[#6B6459] mt-1 font-mono tabular-nums">
              {formatMoney(summary.weeklyAllowance, currency)}/wk ·{' '}
              {formatMoney(summary.dailyAllowance, currency)}/day
            </span>
          </div>
        </div>
      </section>

      {/* Step 01: Monthly Income */}
      <section className="border border-[#DED6C6] bg-white rounded-md p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
            01. Expected Monthly Income
          </h2>
          <p className="text-sm text-[#6B6459] mt-1">
            Enter your net take-home pay, freelance earnings, or starting
            allowance for {formatMonthLabel(monthKey)}.
          </p>
        </div>
        <div className="w-full md:w-72 shrink-0">
          <label
            htmlFor="plan-income"
            className="block text-xs font-medium text-[#6B6459] mb-1.5"
          >
            Total Income ({symbol})
          </label>
          <input
            id="plan-income"
            type="number"
            min="0"
            step="0.01"
            value={monthRecord.income || ''}
            placeholder="0.00"
            onChange={(e) => updateIncome(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#FBF8F1] border border-[#DED6C6] rounded text-base font-mono tabular-nums text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
          />
        </div>
      </section>

      {/* Step 02 & Step 03: Equal Two-Column Itemized Editors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* 02. Fixed Commitments */}
        <section className="border border-[#DED6C6] bg-white rounded-md p-6 flex flex-col">
          <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#DED6C6]">
            <div className="min-w-0 flex-1">
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                02. Fixed Monthly Commitments
              </h2>
              <p className="text-sm text-[#6B6459] mt-0.5">
                Recurring bills set aside upfront (rent, utilities, transit).
              </p>
            </div>
            <span className="font-mono tabular-nums text-lg font-medium text-[#1C1917] shrink-0 whitespace-nowrap">
              {formatMoney(summary.totalFixed, currency)}
            </span>
          </div>

          <div className="mt-4 flex-1">
            {monthRecord.fixedExpenses.length === 0 ? (
              <div className="py-8 text-center border border-dashed border-[#DED6C6] rounded bg-[#FBF8F1]/60">
                <p className="text-sm text-[#6B6459]">
                  No fixed expenses added for this month yet.
                </p>
                <button
                  type="button"
                  onClick={addCommonFixedPresets}
                  className="mt-2 text-xs font-medium text-[#B83B28] underline underline-offset-4 cursor-pointer"
                >
                  Insert common fixed categories
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-[#DED6C6]/70">
                {monthRecord.fixedExpenses.map((item) => (
                  <li
                    key={item.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <span className="text-sm text-[#1C1917] flex-1">
                      {item.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#6B6459] font-mono">
                        {symbol}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        aria-label={`${item.label} amount`}
                        value={item.amount || ''}
                        placeholder="0.00"
                        onChange={(e) =>
                          handleUpdateFixedAmount(item.id, e.target.value)
                        }
                        className="w-28 px-2.5 py-1.5 bg-[#FBF8F1] border border-[#DED6C6] rounded text-right text-sm font-mono tabular-nums text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
                      />
                      <button
                        type="button"
                        aria-label={`Remove ${item.label}`}
                        onClick={() => handleRemoveFixed(item.id)}
                        className="p-1.5 text-[#6B6459] hover:text-[#B83B28] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form
            onSubmit={handleAddFixed}
            className="mt-5 pt-4 border-t border-[#DED6C6] flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              maxLength={80}
              placeholder="Fixed item (e.g. Rent, Fiber Internet)"
              value={newFixedLabel}
              onChange={(e) => setNewFixedLabel(e.target.value)}
              className="flex-1 px-3 py-2 bg-[#FBF8F1] border border-[#DED6C6] rounded text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            />
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder={`Amount (${symbol})`}
              value={newFixedAmount}
              onChange={(e) => setNewFixedAmount(e.target.value)}
              className="sm:w-32 px-3 py-2 bg-[#FBF8F1] border border-[#DED6C6] rounded text-sm font-mono tabular-nums text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#1C1917] hover:bg-[#332E2A] text-white text-sm font-medium rounded transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Item</span>
            </button>
          </form>
        </section>

        {/* 03. Intentional Savings Goal */}
        <section className="border border-[#DED6C6] bg-white rounded-md p-6 flex flex-col">
          <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#DED6C6]">
            <div className="min-w-0 flex-1">
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                03. Intentional Savings Goal
              </h2>
              <p className="text-sm text-[#6B6459] mt-0.5">
                Decide what to set aside for each goal before spending begins.
              </p>
            </div>
            <span className="font-mono tabular-nums text-lg font-medium text-[#2C5E43] shrink-0 whitespace-nowrap">
              {formatMoney(summary.savingsGoal, currency)}
            </span>
          </div>

          <div className="mt-4 flex-1">
            {savingsItems.length === 0 ? (
              <div className="py-8 text-center border border-dashed border-[#DED6C6] rounded bg-[#FBF8F1]/60">
                <p className="text-sm text-[#6B6459]">
                  No savings goals added for this month yet.
                </p>
                <button
                  type="button"
                  onClick={addCommonSavingsPresets}
                  className="mt-2 text-xs font-medium text-[#2C5E43] underline underline-offset-4 cursor-pointer"
                >
                  Insert common savings buckets
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-[#DED6C6]/70">
                {savingsItems.map((item) => (
                  <li
                    key={item.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <span className="text-sm text-[#1C1917] flex-1">
                      {item.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#6B6459] font-mono">
                        {symbol}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        aria-label={`${item.label} amount`}
                        value={item.amount || ''}
                        placeholder="0.00"
                        onChange={(e) =>
                          handleUpdateSavingsAmount(item.id, e.target.value)
                        }
                        className="w-28 px-2.5 py-1.5 bg-[#FBF8F1] border border-[#DED6C6] rounded text-right text-sm font-mono tabular-nums text-[#2C5E43] font-medium focus:outline-none focus:border-[#2C5E43]"
                      />
                      <button
                        type="button"
                        aria-label={`Remove ${item.label}`}
                        onClick={() => handleRemoveSavingsItem(item.id)}
                        className="p-1.5 text-[#6B6459] hover:text-[#B83B28] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form
            onSubmit={handleAddSavingsItem}
            className="mt-5 pt-4 border-t border-[#DED6C6] flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              maxLength={80}
              placeholder="Savings item (e.g. Emergency Fund, Travel)"
              value={newSavingsLabel}
              onChange={(e) => setNewSavingsLabel(e.target.value)}
              className="flex-1 px-3 py-2 bg-[#FBF8F1] border border-[#DED6C6] rounded text-sm text-[#1C1917] focus:outline-none focus:border-[#2C5E43]"
            />
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder={`Amount (${symbol})`}
              value={newSavingsAmount}
              onChange={(e) => setNewSavingsAmount(e.target.value)}
              className="sm:w-32 px-3 py-2 bg-[#FBF8F1] border border-[#DED6C6] rounded text-sm font-mono tabular-nums text-[#2C5E43] focus:outline-none focus:border-[#2C5E43]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#2C5E43] hover:bg-[#234C36] text-white text-sm font-medium rounded transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Item</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
