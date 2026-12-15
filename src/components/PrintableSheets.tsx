import { Copy, RotateCcw } from 'lucide-react';
import {
  formatMoney,
  formatMonthLabel,
  getNormalizedSavingsItems,
  hasMonthlyPlanData,
  PILLARS,
  PILLAR_MAP,
} from '../lib/storage';
import type {
  CurrencyCode,
  ExpenseEntry,
  MonthRecord,
  MonthSummary,
  PaperSize,
  PrintMode,
  WorkspaceView,
} from '../types/kakebo';

export interface SheetSelection {
  monthlyPlan: boolean;
  dailyLog: boolean;
  reflectionsAndSummary: boolean;
}

interface PrintableSheetsProps {
  mode: PrintMode;
  paperSize: PaperSize;
  selection: SheetSelection;
  monthKey: string;
  currency: CurrencyCode;
  monthRecord: MonthRecord;
  expenses: ExpenseEntry[];
  summary: MonthSummary;
  step1CopiedFromPlan?: boolean;
  onCopyStep1FromPlan?: () => void;
  onResetStep1ToBlank?: () => void;
  onNavigate?: (view: WorkspaceView) => void;
}

export function PrintableSheets({
  mode,
  paperSize,
  selection,
  monthKey,
  currency,
  monthRecord,
  expenses,
  summary,
  step1CopiedFromPlan = false,
  onCopyStep1FromPlan,
  onResetStep1ToBlank,
  onNavigate,
}: PrintableSheetsProps) {
  const isBlank = mode === 'blank';
  const planHasData = hasMonthlyPlanData(monthRecord);
  const step1UsesCopiedPlan = isBlank && step1CopiedFromPlan && planHasData;
  const step1IsBlank = isBlank && !step1UsesCopiedPlan;

  const sortedExpenses = expenses
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt));

  const savingsItems = getNormalizedSavingsItems(monthRecord);

  const sheetWidthClass =
    paperSize === 'a4' ? 'max-w-[794px]' : 'max-w-[816px]';

  const blankLogRows = Array.from({ length: 24 }, (_, idx) => idx);
  const blankPlanRows = Array.from({ length: 8 }, (_, idx) => idx);
  const monthLabel = formatMonthLabel(monthKey);

  return (
    <div className="space-y-8 print:space-y-0">
      {/* Dynamic @page size instruction */}
      <style>{`@media print { @page { size: ${paperSize === 'a4' ? 'A4 portrait' : 'letter portrait'}; margin: 12mm; } }`}</style>

      {/* STEP 1: Monthly Opening Plan */}
      {selection.monthlyPlan && (
        <article
          className={`print-sheet bg-white text-[#1C1917] border border-[#DED6C6] shadow-sm mx-auto p-8 sm:p-10 ${sheetWidthClass}`}
        >
          <header className="pb-4 border-b-2 border-[#1C1917] flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#6B6459]">
                Kakebo Worksheet · Step 1 · Monthly Opening Plan
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#1C1917] mt-0.5">
                {step1IsBlank
                  ? 'Monthly Opening Plan'
                  : `Monthly Opening Plan — ${monthLabel}`}
              </h2>
            </div>
            <div className="text-right text-xs font-mono text-[#6B6459]">
              {step1IsBlank ? (
                <div className="space-y-1">
                  <div>Month: __________________</div>
                  <div>Currency: _______</div>
                </div>
              ) : (
                <div>
                  <div>{monthKey}</div>
                  <div>Currency: {currency}</div>
                </div>
              )}
            </div>
          </header>

          {isBlank && (
            <div className="no-print mt-4 px-3.5 py-2.5 bg-[#FBF8F1] border border-[#DED6C6] rounded flex flex-wrap items-center justify-between gap-3">
              {step1UsesCopiedPlan ? (
                <>
                  <span className="text-xs font-medium text-[#2C5E43]">
                    Copied from {monthLabel} Monthly Plan · Steps 2 &amp; 3 remain blank
                  </span>
                  <button
                    type="button"
                    onClick={onResetStep1ToBlank}
                    aria-label="Reset Step 1 Monthly Opening Plan to blank"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#DED6C6] bg-white hover:border-[#1C1917] rounded text-xs font-medium text-[#1C1917] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset to Blank</span>
                  </button>
                </>
              ) : (
                <>
                  <span className="text-xs text-[#6B6459]">
                    {planHasData
                      ? `Want ${monthLabel}’s planned income, fixed bills, and savings goals on this sheet?`
                      : `No entries saved in ${monthLabel}’s Monthly Plan yet.`}
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    {!planHasData && onNavigate && (
                      <button
                        type="button"
                        onClick={() => onNavigate('plan')}
                        className="text-xs font-medium text-[#284B63] underline underline-offset-4 hover:text-[#1E3A4D] cursor-pointer"
                      >
                        Open 1. Monthly Plan →
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!planHasData}
                      onClick={onCopyStep1FromPlan}
                      aria-label={`Copy Step 1 Monthly Opening Plan from ${monthLabel} Monthly Plan`}
                      title={
                        planHasData
                          ? `Populate Step 1 from ${monthLabel} Monthly Plan`
                          : `No entries in ${monthLabel} Monthly Plan`
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#DED6C6] bg-white hover:border-[#284B63] hover:text-[#284B63] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-[#DED6C6] disabled:hover:text-[#6B6459] rounded text-xs font-medium text-[#1C1917] transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy from Monthly Plan</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Kakebo Equation Box */}
          <section className="mt-5 border border-[#1C1917] p-4">
            <p className="text-[11px] uppercase tracking-widest text-[#6B6459] mb-3">
              I. Monthly Budget Equation
            </p>
            <div className="grid grid-cols-4 gap-3 text-center">
              <div className="border-r border-[#DED6C6] pr-2">
                <span className="block text-[11px] text-[#6B6459]">
                  1. Monthly Income
                </span>
                <span className="block mt-2 font-mono tabular-nums text-base font-semibold">
                  {step1IsBlank ? '____________' : formatMoney(summary.totalIncome, currency)}
                </span>
              </div>
              <div className="border-r border-[#DED6C6] pr-2">
                <span className="block text-[11px] text-[#6B6459]">
                  2. Fixed Costs (−)
                </span>
                <span className="block mt-2 font-mono tabular-nums text-base font-semibold">
                  {step1IsBlank ? '____________' : formatMoney(summary.totalFixed, currency)}
                </span>
              </div>
              <div className="border-r border-[#DED6C6] pr-2">
                <span className="block text-[11px] text-[#6B6459]">
                  3. Savings Goal (−)
                </span>
                <span className="block mt-2 font-mono tabular-nums text-base font-semibold">
                  {step1IsBlank ? '____________' : formatMoney(summary.savingsGoal, currency)}
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[#6B6459]">
                  4. Available Spend (=)
                </span>
                <span className="block mt-2 font-mono tabular-nums text-base font-bold">
                  {step1IsBlank ? '____________' : formatMoney(summary.availableSpend, currency)}
                </span>
              </div>
            </div>
          </section>

          {/* Two-Column: Fixed Commitments & Intentional Savings Goals */}
          <section className="mt-6 grid grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs uppercase tracking-widest font-semibold text-[#1C1917] pb-1.5 border-b border-[#1C1917]">
                II. Fixed Monthly Commitments
              </h3>
              <table className="w-full text-xs border-collapse mt-2">
                <thead>
                  <tr className="border-b border-[#DED6C6] text-[#6B6459]">
                    <th className="py-1.5 text-left font-medium">Item</th>
                    <th className="py-1.5 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DED6C6]">
                  {step1IsBlank ? (
                    blankPlanRows.map((idx) => (
                      <tr key={idx}>
                        <td className="py-2.5">&nbsp;</td>
                        <td className="py-2.5 text-right font-mono">&nbsp;</td>
                      </tr>
                    ))
                  ) : monthRecord.fixedExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="py-4 text-[#6B6459] italic">
                        No fixed commitments recorded.
                      </td>
                    </tr>
                  ) : (
                    monthRecord.fixedExpenses.map((item) => (
                      <tr key={item.id}>
                        <td className="py-1.5">{item.label}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">
                          {formatMoney(item.amount, currency)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t border-[#1C1917] font-semibold">
                    <td className="py-2">Total Fixed Commitments</td>
                    <td className="py-2 text-right font-mono tabular-nums">
                      {step1IsBlank ? '__________' : formatMoney(summary.totalFixed, currency)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-widest font-semibold text-[#1C1917] pb-1.5 border-b border-[#1C1917]">
                III. Intentional Savings Goals
              </h3>
              <table className="w-full text-xs border-collapse mt-2">
                <thead>
                  <tr className="border-b border-[#DED6C6] text-[#6B6459]">
                    <th className="py-1.5 text-left font-medium">Savings Goal</th>
                    <th className="py-1.5 text-right font-medium">Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DED6C6]">
                  {step1IsBlank ? (
                    blankPlanRows.map((idx) => (
                      <tr key={idx}>
                        <td className="py-2.5">&nbsp;</td>
                        <td className="py-2.5 text-right font-mono">&nbsp;</td>
                      </tr>
                    ))
                  ) : savingsItems.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="py-4 text-[#6B6459] italic">
                        No savings goals recorded.
                      </td>
                    </tr>
                  ) : (
                    savingsItems.map((item) => (
                      <tr key={item.id}>
                        <td className="py-1.5">{item.label}</td>
                        <td className="py-1.5 text-right font-mono tabular-nums">
                          {formatMoney(item.amount, currency)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t border-[#1C1917] font-semibold">
                    <td className="py-2">Total Savings Target</td>
                    <td className="py-2 text-right font-mono tabular-nums">
                      {step1IsBlank ? '__________' : formatMoney(summary.savingsGoal, currency)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* Allowance Guide & Four Pillar Reference */}
          <section className="mt-6 border border-[#DED6C6] p-4">
            <h3 className="text-xs uppercase tracking-widest font-semibold text-[#1C1917] mb-3">
              IV. Spending Pace &amp; Four-Pillar Guide
            </h3>
            <div className="grid grid-cols-3 gap-4 pb-3 mb-3 border-b border-[#DED6C6] text-xs">
              <div>
                <span className="block text-[#6B6459]">Available Variable Budget</span>
                <span className="font-mono tabular-nums text-sm font-semibold mt-1 block">
                  {step1IsBlank ? '____________' : formatMoney(summary.availableSpend, currency)}
                </span>
              </div>
              <div>
                <span className="block text-[#6B6459]">Weekly Allowance</span>
                <span className="font-mono tabular-nums text-sm font-semibold mt-1 block">
                  {step1IsBlank ? '____________' : formatMoney(summary.weeklyAllowance, currency)}
                </span>
              </div>
              <div>
                <span className="block text-[#6B6459]">Daily Allowance</span>
                <span className="font-mono tabular-nums text-sm font-semibold mt-1 block">
                  {step1IsBlank ? '____________' : formatMoney(summary.dailyAllowance, currency)}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[11px]">
              {PILLARS.map((p) => (
                <div key={p.id}>
                  <span className="font-semibold text-[#1C1917]">
                    {p.title} ({p.categoryTag}):
                  </span>{' '}
                  <span className="text-[#6B6459]">{p.examples}</span>
                </div>
              ))}
            </div>
          </section>
        </article>
      )}

      {/* STEP 2: Daily 4-Pillar Expense Log */}
      {selection.dailyLog && (
        <article
          className={`print-sheet bg-white text-[#1C1917] border border-[#DED6C6] shadow-sm mx-auto p-8 sm:p-10 ${sheetWidthClass}`}
        >
          <header className="pb-4 border-b-2 border-[#1C1917] flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#6B6459]">
                Kakebo Worksheet · Step 2 · Daily Expense Log
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#1C1917] mt-0.5">
                {isBlank
                  ? 'Four-Pillar Daily Expense Log'
                  : `Daily Expense Log — ${formatMonthLabel(monthKey)}`}
              </h2>
            </div>
            <div className="text-right text-xs font-mono text-[#6B6459]">
              {isBlank ? (
                <div>Period: ____ / ____ to ____ / ____</div>
              ) : (
                <div>
                  {sortedExpenses.length}{' '}
                  {sortedExpenses.length === 1 ? 'entry' : 'entries'}
                </div>
              )}
            </div>
          </header>

          {isBlank && (
            <p className="mt-3 text-[11px] text-[#6B6459]">
              Check one pillar per line: <strong>N</strong> = Needs ·{' '}
              <strong>W</strong> = Wants · <strong>C</strong> = Culture ·{' '}
              <strong>U</strong> = Unexpected
            </p>
          )}

          <table className="w-full text-xs border-collapse mt-4">
            <thead>
              <tr className="border-b-2 border-[#1C1917] text-[#1C1917]">
                <th className="py-2 pr-2 text-left font-semibold w-24">Date</th>
                <th className="py-2 px-2 text-left font-semibold">
                  Description &amp; Note
                </th>
                <th className="py-2 px-2 text-center font-semibold w-32">
                  {isBlank ? 'N · W · C · U' : 'Pillar'}
                </th>
                <th className="py-2 pl-2 text-right font-semibold w-28">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DED6C6]">
              {isBlank ? (
                blankLogRows.map((idx) => (
                  <tr key={idx} className="print-row-avoid-break">
                    <td className="py-2.5 pr-2 font-mono text-[#6B6459]">
                      ____ / ____
                    </td>
                    <td className="py-2.5 px-2">&nbsp;</td>
                    <td className="py-2.5 px-2 text-center font-mono text-[11px] text-[#6B6459]">
                      [ ] [ ] [ ] [ ]
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono">&nbsp;</td>
                  </tr>
                ))
              ) : sortedExpenses.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-10 text-center text-[#6B6459] italic"
                  >
                    No expenses logged for {formatMonthLabel(monthKey)}.
                  </td>
                </tr>
              ) : (
                sortedExpenses.map((entry) => (
                  <tr key={entry.id} className="print-row-avoid-break">
                    <td className="py-2 pr-2 font-mono tabular-nums text-[#6B6459] whitespace-nowrap align-top">
                      {entry.date}
                    </td>
                    <td className="py-2 px-2 align-top">
                      <span className="font-medium text-[#1C1917]">
                        {entry.title}
                      </span>
                      {entry.note && (
                        <span className="block text-[11px] text-[#6B6459]">
                          {entry.note}
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-2 text-center whitespace-nowrap align-top">
                      {PILLAR_MAP[entry.pillar]?.title ?? entry.pillar}
                    </td>
                    <td className="py-2 pl-2 text-right font-mono tabular-nums font-medium whitespace-nowrap align-top">
                      {formatMoney(entry.amount, currency)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#1C1917] font-semibold">
                <td colSpan={3} className="py-2.5 text-right pr-3">
                  Page / Month Total
                </td>
                <td className="py-2.5 text-right font-mono tabular-nums">
                  {isBlank ? '____________' : formatMoney(summary.totalSpent, currency)}
                </td>
              </tr>
            </tfoot>
          </table>
        </article>
      )}

      {/* STEP 3: Weekly Tally & Month-End Reflections */}
      {selection.reflectionsAndSummary && (
        <article
          className={`print-sheet bg-white text-[#1C1917] border border-[#DED6C6] shadow-sm mx-auto p-8 sm:p-10 ${sheetWidthClass}`}
        >
          <header className="pb-4 border-b-2 border-[#1C1917] flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#6B6459]">
                Kakebo Worksheet · Step 3 · Weekly Tally &amp; Reflections
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#1C1917] mt-0.5">
                {isBlank
                  ? 'Weekly Tally & Month-End Reflections'
                  : `Weekly Tally & Reflections — ${formatMonthLabel(monthKey)}`}
              </h2>
            </div>
            <div className="text-right text-xs font-mono text-[#6B6459]">
              {isBlank ? 'Month: _____________' : monthKey}
            </div>
          </header>

          <section className="mt-5">
            <h3 className="text-xs uppercase tracking-widest font-semibold text-[#1C1917] pb-1.5 border-b border-[#1C1917]">
              I. Weekly Pillar Matrix
            </h3>
            <table className="w-full text-xs border-collapse mt-2">
              <thead>
                <tr className="border-b border-[#1C1917] text-[#6B6459]">
                  <th className="py-2 text-left font-medium">Week</th>
                  <th className="py-2 text-right font-medium">Needs</th>
                  <th className="py-2 text-right font-medium">Wants</th>
                  <th className="py-2 text-right font-medium">Culture</th>
                  <th className="py-2 text-right font-medium">Unexpected</th>
                  <th className="py-2 text-right font-semibold text-[#1C1917]">
                    Weekly Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DED6C6]">
                {summary.weeks.map((wk) => (
                  <tr key={wk.weekNumber}>
                    <td className="py-2.5 font-medium">
                      Week {wk.weekNumber}{' '}
                      <span className="text-[#6B6459] font-normal">
                        ({wk.label})
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums">
                      {isBlank ? '________' : formatMoney(wk.needs, currency)}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums">
                      {isBlank ? '________' : formatMoney(wk.wants, currency)}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums">
                      {isBlank ? '________' : formatMoney(wk.culture, currency)}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums">
                      {isBlank
                        ? '________'
                        : formatMoney(wk.unexpected, currency)}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums font-semibold">
                      {isBlank ? '__________' : formatMoney(wk.total, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#1C1917] font-semibold">
                  <td className="py-2.5">Monthly Pillar Totals</td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {isBlank
                      ? '________'
                      : formatMoney(summary.pillarTotals.needs, currency)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {isBlank
                      ? '________'
                      : formatMoney(summary.pillarTotals.wants, currency)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {isBlank
                      ? '________'
                      : formatMoney(summary.pillarTotals.culture, currency)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {isBlank
                      ? '________'
                      : formatMoney(summary.pillarTotals.unexpected, currency)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {isBlank
                      ? '__________'
                      : formatMoney(summary.totalSpent, currency)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </section>

          <section className="mt-5 border border-[#1C1917] p-4">
            <h3 className="text-xs uppercase tracking-widest font-semibold text-[#1C1917] mb-3">
              II. End-of-Month Closing Ledger
            </h3>
            <div className="grid grid-cols-2 gap-6 text-xs">
              <div className="space-y-2.5">
                <div className="flex justify-between border-b border-[#DED6C6] pb-1">
                  <span>Available Variable Budget</span>
                  <span className="font-mono tabular-nums font-medium">
                    {isBlank
                      ? '____________'
                      : formatMoney(summary.availableSpend, currency)}
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#DED6C6] pb-1">
                  <span>Actual Total Variable Spending</span>
                  <span className="font-mono tabular-nums font-medium">
                    {isBlank
                      ? '____________'
                      : formatMoney(summary.totalSpent, currency)}
                  </span>
                </div>
                <div className="flex justify-between font-semibold pt-0.5">
                  <span>Remaining Budget Variance</span>
                  <span className="font-mono tabular-nums">
                    {isBlank
                      ? '____________'
                      : formatMoney(summary.remainingBalance, currency)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex justify-between border-b border-[#DED6C6] pb-1">
                  <span>Target Savings Set at Start</span>
                  <span className="font-mono tabular-nums font-medium">
                    {isBlank
                      ? '____________'
                      : formatMoney(summary.savingsGoal, currency)}
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#DED6C6] pb-1">
                  <span>Actual Savings Retained</span>
                  <span className="font-mono tabular-nums font-medium">
                    {isBlank
                      ? '____________'
                      : formatMoney(summary.projectedSavings, currency)}
                  </span>
                </div>
                <div className="flex justify-between font-semibold pt-0.5">
                  <span>Signed / Closed Date</span>
                  <span className="font-mono">
                    {isBlank ? '____ / ____ / ____' : new Date().toISOString().slice(0, 10)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-5">
            <h3 className="text-xs uppercase tracking-widest font-semibold text-[#1C1917] pb-1.5 border-b border-[#1C1917]">
              III. The Four Questions of Kakebo
            </h3>
            <div className="mt-3 space-y-3.5 text-xs">
              {[
                {
                  q: '01. How much money do you have available?',
                  val: monthRecord.reflection.qAvailable,
                },
                {
                  q: '02. How much would you like to save?',
                  val: monthRecord.reflection.qSaveTarget,
                },
                {
                  q: '03. How much are you actually spending?',
                  val: monthRecord.reflection.qSpendingReview,
                },
                {
                  q: '04. How can you improve next month?',
                  val: monthRecord.reflection.qImproveNextMonth,
                },
              ].map((item) => (
                <div key={item.q}>
                  <p className="font-semibold text-[#1C1917]">{item.q}</p>
                  {isBlank ? (
                    <div className="mt-1 space-y-2.5">
                      <div className="border-b border-[#DED6C6] h-3.5" />
                      <div className="border-b border-[#DED6C6] h-3.5" />
                    </div>
                  ) : (
                    <p className="mt-1 text-[#292524] leading-relaxed min-h-[24px] border-b border-[#DED6C6] pb-1">
                      {item.val.trim() || '—'}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        </article>
      )}
    </div>
  );
}
