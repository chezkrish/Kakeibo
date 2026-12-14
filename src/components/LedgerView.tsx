import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import {
  formatMoney,
  formatMonthLabel,
  getWeekNumberFromDate,
  PILLARS,
  PILLAR_MAP,
} from '../lib/storage';
import type {
  CurrencyCode,
  ExpenseEntry,
  MonthRecord,
  MonthSummary,
  PillarId,
  WorkspaceView,
} from '../types/kakebo';

interface LedgerViewProps {
  monthKey: string;
  currency: CurrencyCode;
  monthRecord: MonthRecord;
  expenses: ExpenseEntry[];
  summary: MonthSummary;
  onOpenLogModal: () => void;
  onEditEntry: (entry: ExpenseEntry) => void;
  onDeleteEntry: (id: string) => void;
  onNavigate: (view: WorkspaceView) => void;
  onLoadSampleMonth: () => void;
}

export function LedgerView({
  monthKey,
  currency,
  monthRecord,
  expenses,
  summary,
  onOpenLogModal,
  onEditEntry,
  onDeleteEntry,
  onNavigate,
  onLoadSampleMonth,
}: LedgerViewProps) {
  const [pillarFilter, setPillarFilter] = useState<'all' | PillarId>('all');
  const [weekFilter, setWeekFilter] = useState<'all' | number>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState(false);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses
      .filter((item) => {
        if (pillarFilter !== 'all' && item.pillar !== pillarFilter) return false;
        if (weekFilter !== 'all' && getWeekNumberFromDate(item.date) !== weekFilter) {
          return false;
        }
        if (q) {
          const inTitle = item.title.toLowerCase().includes(q);
          const inNote = (item.note ?? '').toLowerCase().includes(q);
          if (!inTitle && !inNote) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [expenses, pillarFilter, weekFilter, searchQuery]);

  const hasPlanConfigured =
    monthRecord.income > 0 ||
    monthRecord.fixedExpenses.length > 0 ||
    monthRecord.savingsGoal > 0;

  const spendRatio =
    summary.availableSpend > 0
      ? Math.min(100, Math.round((summary.totalSpent / summary.availableSpend) * 100))
      : 0;

  return (
    <div className="space-y-8">
      {/* Monthly Editorial Masthead */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DED6C6]">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#6B6459] mb-1">
            Step 2 of 4 · Monthly Household Ledger
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C1917] tracking-tight text-balance">
            {formatMonthLabel(monthKey)}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm text-[#6B6459]">
          {!hasPlanConfigured ? (
            <button
              type="button"
              onClick={() => onNavigate('plan')}
              className="underline decoration-[#B83B28] underline-offset-4 text-[#1C1917] hover:text-[#B83B28] font-medium cursor-pointer"
            >
              Set monthly income &amp; savings target →
            </button>
          ) : (
            <div className="flex items-center gap-2 font-mono tabular-nums text-xs sm:text-sm">
              <span>Daily allowance: {formatMoney(summary.dailyAllowance, currency)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {summary.isOverBudget
                  ? 'Over budget'
                  : `${spendRatio}% of monthly budget used`}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* 4-Column Summary Strip */}
      <section aria-label="Monthly financial overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#DED6C6] bg-white divide-y lg:divide-y-0 divide-x-0 sm:divide-x divide-[#DED6C6] rounded-md overflow-hidden">
          <div className="p-5">
            <p className="text-xs text-[#6B6459]">Available to Spend</p>
            <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#1C1917]">
              {formatMoney(summary.availableSpend, currency)}
            </p>
            <p className="mt-1.5 text-xs text-[#6B6459]">
              Income minus fixed &amp; savings
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs text-[#6B6459]">Spent This Month</p>
            <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#1C1917]">
              {formatMoney(summary.totalSpent, currency)}
            </p>
            <p className="mt-1.5 text-xs text-[#6B6459]">
              {expenses.length} {expenses.length === 1 ? 'entry' : 'entries'} logged
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs text-[#6B6459]">Remaining Balance</p>
            <p
              className={`mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-medium ${
                summary.isOverBudget ? 'text-[#B83B28]' : 'text-[#2C5E43]'
              }`}
            >
              {formatMoney(summary.remainingBalance, currency)}
            </p>
            <p className="mt-1.5 text-xs text-[#6B6459]">
              {summary.isOverBudget
                ? 'Exceeded planned allowance'
                : 'Within monthly allowance'}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs text-[#6B6459]">Savings Target</p>
            <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#2C5E43]">
              {formatMoney(summary.savingsGoal, currency)}
            </p>
            <p className="mt-1.5 text-xs text-[#6B6459]">
              Projected: {formatMoney(summary.projectedSavings, currency)}
            </p>
          </div>
        </div>
      </section>

      {/* Four Pillars Breakdown */}
      <section aria-label="Four Kakebo pillars">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
            The Four Spending Pillars
          </h2>
          <span className="text-xs text-[#6B6459]">
            Click a pillar to filter entries
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PILLARS.map((p) => {
            const amount = summary.pillarTotals[p.id];
            const share =
              summary.totalSpent > 0
                ? Math.round((amount / summary.totalSpent) * 100)
                : 0;
            const isSelected = pillarFilter === p.id;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  setPillarFilter((curr) => (curr === p.id ? 'all' : p.id))
                }
                className={`text-left p-5 rounded-md border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-white border-[#1C1917]'
                    : 'bg-white/75 border-[#DED6C6] hover:bg-white'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className={`text-base font-semibold ${p.textClass}`}>
                    {p.title}
                  </span>
                  <span className="text-xs text-[#6B6459]">{p.categoryTag}</span>
                </div>

                <p className="mt-3 font-mono tabular-nums text-2xl font-medium text-[#1C1917]">
                  {formatMoney(amount, currency)}
                </p>

                <div className="mt-3 h-1 w-full bg-[#F3EDE0] overflow-hidden rounded-xs">
                  <div
                    className={`h-full ${p.bgBarClass}`}
                    style={{ width: `${share}%` }}
                  />
                </div>

                <p className="mt-2 text-xs text-[#6B6459] tabular-nums">
                  {share}% of spending
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Daily Expense Log or Empty State */}
      <section aria-label="Expense entries">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DED6C6]">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
            Daily Expense Log
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-[#6B6459] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search description or note..."
                className="pl-8 pr-3 py-1.5 bg-white border border-[#DED6C6] rounded text-xs text-[#1C1917] w-56 focus:outline-none focus:border-[#1C1917]"
              />
            </div>

            {/* Week Filter */}
            <select
              aria-label="Filter by week"
              value={weekFilter}
              onChange={(e) =>
                setWeekFilter(
                  e.target.value === 'all' ? 'all' : Number(e.target.value),
                )
              }
              className="px-2.5 py-1.5 bg-white border border-[#DED6C6] rounded text-xs text-[#1C1917] cursor-pointer"
            >
              <option value="all">All Weeks</option>
              <option value={1}>Week 1 (Days 1–7)</option>
              <option value={2}>Week 2 (Days 8–14)</option>
              <option value={3}>Week 3 (Days 15–21)</option>
              <option value={4}>Week 4 (Days 22–28)</option>
              <option value={5}>Week 5 (Days 29+)</option>
            </select>

            {/* Pillar Filter Segmented Control */}
            <div className="flex items-center gap-1 p-1 bg-[#F3EDE0] rounded">
              <button
                type="button"
                onClick={() => setPillarFilter('all')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  pillarFilter === 'all'
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#6B6459] hover:text-[#1C1917]'
                }`}
              >
                All
              </button>
              {PILLARS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPillarFilter(p.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    pillarFilter === p.id
                      ? 'bg-white text-[#1C1917] shadow-xs'
                      : 'text-[#6B6459] hover:text-[#1C1917]'
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        {expenses.length === 0 ? (
          <div className="mt-6 border border-[#DED6C6] bg-white rounded-md overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 bg-[#F3EDE0] min-h-56 relative overflow-hidden">
              {!bannerError ? (
                <img
                  src="/src/assets/images/kakebo_washi_banner_1797240187830.jpg"
                  alt="Open Japanese Washi Kakebo notebook with fountain pen and hanko seal"
                  referrerPolicy="no-referrer"
                  onError={() => setBannerError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 text-center">
                  <span className="font-serif text-3xl text-[#1C1917]/60">
                    Kakebo Ledger
                  </span>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 p-8 flex flex-col justify-center">
              <p className="text-xs uppercase tracking-widest text-[#6B6459]">
                Begin {formatMonthLabel(monthKey)}
              </p>
              <h3 className="font-serif text-3xl font-semibold text-[#1C1917] mt-1">
                Mindful spending begins with noticing each purchase.
              </h3>
              <p className="mt-3 text-sm text-[#6B6459] leading-relaxed max-w-xl">
                Everything you record is saved privately in this browser with
                one-click printing for blank paper worksheets or filled monthly
                reports. Start by setting your monthly plan, logging your first
                expense, or loading a sample month to explore.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenLogModal}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#B83B28] hover:bg-[#9D301F] rounded cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Log First Expense</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('plan')}
                  className="px-4 py-2 text-sm font-medium text-[#1C1917] border border-[#DED6C6] hover:bg-[#F3EDE0] rounded cursor-pointer"
                >
                  Set Monthly Plan
                </button>
                <button
                  type="button"
                  onClick={onLoadSampleMonth}
                  className="px-4 py-2 text-sm font-medium text-[#6B6459] hover:text-[#1C1917] underline underline-offset-4 cursor-pointer"
                >
                  Load Sample Month
                </button>
              </div>
            </div>
          </div>
        ) : filteredExpenses.length === 0 ? (
          <div className="mt-6 p-10 text-center border border-[#DED6C6] bg-white rounded-md">
            <p className="text-sm text-[#6B6459]">
              No expenses match your current search or pillar filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setPillarFilter('all');
                setWeekFilter('all');
                setSearchQuery('');
              }}
              className="mt-3 text-sm font-medium text-[#B83B28] underline underline-offset-4 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-4 border border-[#DED6C6] bg-white rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DED6C6] bg-[#F3EDE0]/50 text-xs font-medium text-[#6B6459]">
                  <th className="py-3 px-4 whitespace-nowrap">Date</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 whitespace-nowrap">Pillar</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Amount</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DED6C6]/70 text-sm">
                {filteredExpenses.map((entry) => {
                  const pillarMeta = PILLAR_MAP[entry.pillar];
                  const isConfirming = deletingId === entry.id;
                  return (
                    <tr
                      key={entry.id}
                      className="hover:bg-[#FBF8F1] transition-colors"
                    >
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#6B6459] whitespace-nowrap">
                        {entry.date}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#1C1917]">
                          {entry.title}
                        </div>
                        {entry.note && (
                          <div className="text-xs text-[#6B6459] mt-0.5">
                            {entry.note}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`text-xs font-medium ${pillarMeta.textClass}`}>
                          {pillarMeta.title}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-[#1C1917] whitespace-nowrap">
                        {formatMoney(entry.amount, currency)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {isConfirming ? (
                          <span className="inline-flex items-center gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteEntry(entry.id);
                                setDeletingId(null);
                              }}
                              className="font-medium text-[#B83B28] hover:underline cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingId(null)}
                              className="text-[#6B6459] hover:text-[#1C1917] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Edit ${entry.title}`}
                              onClick={() => onEditEntry(entry)}
                              className="p-1.5 text-[#6B6459] hover:text-[#1C1917] rounded cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${entry.title}`}
                              onClick={() => setDeletingId(entry.id)}
                              className="p-1.5 text-[#6B6459] hover:text-[#B83B28] rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
