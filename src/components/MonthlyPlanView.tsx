import { useEffect, useState } from 'react';
import { Copy, Plus } from 'lucide-react';
import {
  copyPlanItems,
  CURRENCIES,
  createId,
  formatMoney,
  formatMonthLabel,
  getNormalizedSavingsItems,
  movePlanItemByOffset,
  reorderPlanItems,
} from '../lib/storage';
import { CurrencyAmountInput } from './CurrencyAmountInput';
import { EditablePlanList } from './EditablePlanList';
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
  previousMonthKey: string;
  previousMonthRecord: MonthRecord | null;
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
  previousMonthKey,
  previousMonthRecord,
  currency,
  monthRecord,
  summary,
  onUpdateMonth,
  onNavigate,
}: MonthlyPlanViewProps) {
  const [newFixedLabel, setNewFixedLabel] = useState('');
  const [newFixedAmount, setNewFixedAmount] = useState(0);
  const [newSavingsLabel, setNewSavingsLabel] = useState('');
  const [newSavingsAmount, setNewSavingsAmount] = useState(0);
  const [fixedCopyPrompt, setFixedCopyPrompt] = useState(false);
  const [savingsCopyPrompt, setSavingsCopyPrompt] = useState(false);
  const [fixedNotice, setFixedNotice] = useState<string | null>(null);
  const [savingsNotice, setSavingsNotice] = useState<string | null>(null);

  useEffect(() => {
    setFixedCopyPrompt(false);
    setSavingsCopyPrompt(false);
    setFixedNotice(null);
    setSavingsNotice(null);
  }, [monthKey]);

  const symbol = CURRENCIES[currency]?.symbol ?? '$';
  const savingsItems = getNormalizedSavingsItems(monthRecord);
  const previousMonthLabel = formatMonthLabel(previousMonthKey);
  const previousFixedItems = previousMonthRecord?.fixedExpenses ?? [];
  const previousSavingsItems = previousMonthRecord
    ? getNormalizedSavingsItems(previousMonthRecord)
    : [];

  const updateIncome = (num: number) => {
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
    const amt = newSavingsAmount;
    if (!label || !Number.isFinite(amt) || amt <= 0) return;

    const nextItem: SavingsGoalItem = {
      id: createId('sav'),
      label,
      amount: Math.round(amt * 100) / 100,
    };

    commitSavingsItems([...savingsItems, nextItem]);
    setNewSavingsLabel('');
    setNewSavingsAmount(0);
  };

  const handleUpdateSavingsLabel = (id: string, nextLabel: string) => {
    commitSavingsItems(
      savingsItems.map((item) =>
        item.id === id ? { ...item, label: nextLabel } : item,
      ),
    );
  };

  const handleUpdateSavingsAmount = (id: string, num: number) => {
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

  const handleReorderSavings = (fromId: string, toId: string) => {
    commitSavingsItems(reorderPlanItems(savingsItems, fromId, toId));
  };

  const handleMoveSavingsOffset = (id: string, offset: -1 | 1) => {
    commitSavingsItems(movePlanItemByOffset(savingsItems, id, offset));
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
    const amt = newFixedAmount;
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
    setNewFixedAmount(0);
  };

  const handleUpdateFixedLabel = (id: string, nextLabel: string) => {
    onUpdateMonth({
      ...monthRecord,
      fixedExpenses: monthRecord.fixedExpenses.map((item) =>
        item.id === id ? { ...item, label: nextLabel } : item,
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleUpdateFixedAmount = (id: string, num: number) => {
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

  const handleReorderFixed = (fromId: string, toId: string) => {
    onUpdateMonth({
      ...monthRecord,
      fixedExpenses: reorderPlanItems(monthRecord.fixedExpenses, fromId, toId),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleMoveFixedOffset = (id: string, offset: -1 | 1) => {
    onUpdateMonth({
      ...monthRecord,
      fixedExpenses: movePlanItemByOffset(monthRecord.fixedExpenses, id, offset),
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

  const applyCopyFixed = (mode: 'replace' | 'append-missing') => {
    const result = copyPlanItems(
      previousFixedItems,
      monthRecord.fixedExpenses,
      'fix',
      mode,
    );
    onUpdateMonth({
      ...monthRecord,
      fixedExpenses: result.items,
      updatedAt: new Date().toISOString(),
    });
    setFixedCopyPrompt(false);
    if (result.addedCount === 0) {
      setFixedNotice(`All ${previousMonthLabel} items already listed.`);
    } else {
      setFixedNotice(
        mode === 'replace'
          ? `Copied ${result.addedCount} ${result.addedCount === 1 ? 'item' : 'items'}.`
          : `Added ${result.addedCount} ${result.addedCount === 1 ? 'item' : 'items'}.`,
      );
    }
  };

  const handleCopyFixedClick = () => {
    if (previousFixedItems.length === 0) return;
    if (monthRecord.fixedExpenses.length === 0) {
      applyCopyFixed('replace');
    } else {
      setFixedCopyPrompt(true);
      setFixedNotice(null);
    }
  };

  const applyCopySavings = (mode: 'replace' | 'append-missing') => {
    const result = copyPlanItems(
      previousSavingsItems,
      savingsItems,
      'sav',
      mode,
    );
    commitSavingsItems(result.items);
    setSavingsCopyPrompt(false);
    if (result.addedCount === 0) {
      setSavingsNotice(`All ${previousMonthLabel} goals already listed.`);
    } else {
      setSavingsNotice(
        mode === 'replace'
          ? `Copied ${result.addedCount} ${result.addedCount === 1 ? 'goal' : 'goals'}.`
          : `Added ${result.addedCount} ${result.addedCount === 1 ? 'goal' : 'goals'}.`,
      );
    }
  };

  const handleCopySavingsClick = () => {
    if (previousSavingsItems.length === 0) return;
    if (savingsItems.length === 0) {
      applyCopySavings('replace');
    } else {
      setSavingsCopyPrompt(true);
      setSavingsNotice(null);
    }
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
          className="text-sm font-medium text-[#1C1917] underline decoration-[#284B63] underline-offset-4 hover:text-[#284B63] cursor-pointer self-start sm:self-auto"
        >
          Return to Daily Ledger →
        </button>
      </section>

      {/* Kakebo Core Equation Banner */}
      <section className="border border-[#DED6C6] bg-white rounded-md p-6">
        <p className="text-xs uppercase tracking-widest text-[#6B6459] mb-4">
          The Kakebo Equation
        </p>
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1.4fr)] gap-4 items-center">
          <div>
            <span className="block text-xs text-[#6B6459]">Income</span>
            <span className="font-mono tabular-nums text-xl font-medium text-[#1C1917]">
              {formatMoney(summary.totalIncome, currency)}
            </span>
          </div>
          <div className="hidden md:block text-center font-mono text-[#6B6459]">−</div>
          <div>
            <span className="block text-xs text-[#6B6459]">Fixed Costs</span>
            <span className="font-mono tabular-nums text-xl font-medium text-[#1C1917]">
              {formatMoney(summary.totalFixed, currency)}
            </span>
          </div>
          <div className="hidden md:block text-center font-mono text-[#6B6459]">−</div>
          <div>
            <span className="block text-xs text-[#6B6459]">Savings Goal</span>
            <span className="font-mono tabular-nums text-xl font-medium text-[#2C5E43]">
              {formatMoney(summary.savingsGoal, currency)}
            </span>
          </div>
          <div className="hidden md:block text-center font-mono text-[#6B6459]">=</div>
          <div className="p-4 bg-[#F3EDE0]/70 border border-[#DED6C6] rounded">
            <span className="block text-xs text-[#6B6459]">
              Available for 4 Pillars
            </span>
            <span
              className={`font-mono tabular-nums text-2xl font-semibold ${
                summary.availableSpend < 0 ? 'text-[#8A5E19]' : 'text-[#1C1917]'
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
          <CurrencyAmountInput
            id="plan-income"
            value={monthRecord.income}
            currency={currency}
            placeholder="0.00"
            onValueChange={updateIncome}
            className="w-full px-3.5 py-2.5 bg-[#FBF8F1] border border-[#DED6C6] rounded text-base font-mono tabular-nums text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
          />
        </div>
      </section>

      {/* Step 02 & Step 03: Equal Two-Column Itemized Editors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* 02. Fixed Commitments */}
        <section className="border border-[#DED6C6] bg-white rounded-md p-6 flex flex-col">
          <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#DED6C6] lg:min-h-[4.25rem]">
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

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            {fixedCopyPrompt ? (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#6B6459]">
                  Copy from {previousMonthLabel}:
                </span>
                <button
                  type="button"
                  onClick={() => applyCopyFixed('append-missing')}
                  className="px-2.5 py-1 bg-[#284B63] hover:bg-[#1E3A4D] text-white rounded font-medium cursor-pointer"
                >
                  Add missing
                </button>
                <button
                  type="button"
                  onClick={() => applyCopyFixed('replace')}
                  className="px-2.5 py-1 border border-[#DED6C6] bg-[#FBF8F1] hover:bg-[#F3EDE0] text-[#1C1917] rounded font-medium cursor-pointer"
                >
                  Replace list
                </button>
                <button
                  type="button"
                  onClick={() => setFixedCopyPrompt(false)}
                  className="px-2 py-1 text-[#6B6459] hover:text-[#1C1917] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={previousFixedItems.length === 0}
                onClick={handleCopyFixedClick}
                aria-label={`Copy fixed commitments from ${previousMonthLabel}`}
                title={
                  previousFixedItems.length === 0
                    ? `No fixed commitments saved in ${previousMonthLabel}`
                    : `Copy ${previousFixedItems.length} fixed commitments from ${previousMonthLabel}`
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#DED6C6] bg-[#FBF8F1] hover:border-[#284B63] hover:text-[#284B63] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-[#DED6C6] disabled:hover:text-[#6B6459] rounded text-xs font-medium text-[#1C1917] transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  Copy from {previousMonthLabel}
                  {previousFixedItems.length > 0
                    ? ` (${previousFixedItems.length})`
                    : ''}
                </span>
              </button>
            )}

            {previousFixedItems.length === 0 ? (
              <span className="text-xs text-[#6B6459]">
                No entries in {previousMonthLabel}
              </span>
            ) : fixedNotice ? (
              <span className="text-xs text-[#284B63] font-medium">
                {fixedNotice}
              </span>
            ) : null}
          </div>

          <div className="mt-3 flex-1">
            {monthRecord.fixedExpenses.length === 0 ? (
              <div className="py-8 text-center border border-dashed border-[#DED6C6] rounded bg-[#FBF8F1]/60">
                <p className="text-sm text-[#6B6459]">
                  No fixed expenses added for this month yet.
                </p>
                <button
                  type="button"
                  onClick={addCommonFixedPresets}
                  className="mt-2 text-xs font-medium text-[#284B63] underline underline-offset-4 cursor-pointer"
                >
                  Insert common fixed categories
                </button>
              </div>
            ) : (
              <EditablePlanList
                items={monthRecord.fixedExpenses}
                currency={currency}
                sectionName="Fixed commitments"
                accentVariant="indigo"
                fallbackLabel="Fixed item"
                onUpdateLabel={handleUpdateFixedLabel}
                onUpdateAmount={handleUpdateFixedAmount}
                onRemove={handleRemoveFixed}
                onReorder={handleReorderFixed}
                onMoveOffset={handleMoveFixedOffset}
              />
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
            <CurrencyAmountInput
              value={newFixedAmount}
              currency={currency}
              ariaLabel="New fixed item amount"
              placeholder={`Amount (${symbol})`}
              onValueChange={setNewFixedAmount}
              className="sm:w-36 px-3 py-2 bg-[#FBF8F1] border border-[#DED6C6] rounded text-sm font-mono tabular-nums text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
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
          <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#DED6C6] lg:min-h-[4.25rem]">
            <div className="min-w-0 flex-1">
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                03. Intentional Savings Goal
              </h2>
              <p className="text-sm text-[#6B6459] mt-0.5">
                Targets set aside for each goal before spending begins.
              </p>
            </div>
            <span className="font-mono tabular-nums text-lg font-medium text-[#2C5E43] shrink-0 whitespace-nowrap">
              {formatMoney(summary.savingsGoal, currency)}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            {savingsCopyPrompt ? (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#6B6459]">
                  Copy from {previousMonthLabel}:
                </span>
                <button
                  type="button"
                  onClick={() => applyCopySavings('append-missing')}
                  className="px-2.5 py-1 bg-[#2C5E43] hover:bg-[#234C36] text-white rounded font-medium cursor-pointer"
                >
                  Add missing
                </button>
                <button
                  type="button"
                  onClick={() => applyCopySavings('replace')}
                  className="px-2.5 py-1 border border-[#DED6C6] bg-[#FBF8F1] hover:bg-[#F3EDE0] text-[#1C1917] rounded font-medium cursor-pointer"
                >
                  Replace list
                </button>
                <button
                  type="button"
                  onClick={() => setSavingsCopyPrompt(false)}
                  className="px-2 py-1 text-[#6B6459] hover:text-[#1C1917] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={previousSavingsItems.length === 0}
                onClick={handleCopySavingsClick}
                aria-label={`Copy savings goals from ${previousMonthLabel}`}
                title={
                  previousSavingsItems.length === 0
                    ? `No savings goals saved in ${previousMonthLabel}`
                    : `Copy ${previousSavingsItems.length} savings goals from ${previousMonthLabel}`
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#DED6C6] bg-[#FBF8F1] hover:border-[#2C5E43] hover:text-[#2C5E43] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-[#DED6C6] disabled:hover:text-[#6B6459] rounded text-xs font-medium text-[#1C1917] transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  Copy from {previousMonthLabel}
                  {previousSavingsItems.length > 0
                    ? ` (${previousSavingsItems.length})`
                    : ''}
                </span>
              </button>
            )}

            {previousSavingsItems.length === 0 ? (
              <span className="text-xs text-[#6B6459]">
                No entries in {previousMonthLabel}
              </span>
            ) : savingsNotice ? (
              <span className="text-xs text-[#2C5E43] font-medium">
                {savingsNotice}
              </span>
            ) : null}
          </div>

          <div className="mt-3 flex-1">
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
              <EditablePlanList
                items={savingsItems}
                currency={currency}
                sectionName="Savings goals"
                accentVariant="pine"
                fallbackLabel="Savings goal"
                onUpdateLabel={handleUpdateSavingsLabel}
                onUpdateAmount={handleUpdateSavingsAmount}
                onRemove={handleRemoveSavingsItem}
                onReorder={handleReorderSavings}
                onMoveOffset={handleMoveSavingsOffset}
              />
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
            <CurrencyAmountInput
              value={newSavingsAmount}
              currency={currency}
              ariaLabel="New savings goal amount"
              placeholder={`Amount (${symbol})`}
              onValueChange={setNewSavingsAmount}
              className="sm:w-36 px-3 py-2 bg-[#FBF8F1] border border-[#DED6C6] rounded text-sm font-mono tabular-nums text-[#2C5E43] focus:outline-none focus:border-[#2C5E43]"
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
