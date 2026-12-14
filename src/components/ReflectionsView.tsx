import { useState } from 'react';
import { formatMoney, formatMonthLabel } from '../lib/storage';
import type {
  CurrencyCode,
  MonthRecord,
  MonthlyReflection,
  MonthSummary,
  WorkspaceView,
} from '../types/kakebo';

interface ReflectionsViewProps {
  monthKey: string;
  currency: CurrencyCode;
  monthRecord: MonthRecord;
  summary: MonthSummary;
  onUpdateMonth: (updated: MonthRecord) => void;
  onNavigate: (view: WorkspaceView) => void;
}

export function ReflectionsView({
  monthKey,
  currency,
  monthRecord,
  summary,
  onUpdateMonth,
  onNavigate,
}: ReflectionsViewProps) {
  const [emblemError, setEmblemError] = useState(false);

  const updateReflectionField = (
    field: keyof MonthlyReflection,
    value: string,
  ) => {
    onUpdateMonth({
      ...monthRecord,
      reflection: {
        ...monthRecord.reflection,
        [field]: value,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  const questions: Array<{
    key: keyof MonthlyReflection;
    number: string;
    prompt: string;
    contextValue: string;
    placeholder: string;
  }> = [
    {
      key: 'qAvailable',
      number: '01.',
      prompt: 'How much money do you have available?',
      contextValue: `Income ${formatMoney(summary.totalIncome, currency)} − Fixed ${formatMoney(summary.totalFixed, currency)} = ${formatMoney(summary.totalIncome - summary.totalFixed, currency)}`,
      placeholder:
        'Note any changes in income, irregular bills, or how accurate your starting estimate felt...',
    },
    {
      key: 'qSaveTarget',
      number: '02.',
      prompt: 'How much would you like to save?',
      contextValue: `Target ${formatMoney(summary.savingsGoal, currency)} · Projected ${formatMoney(summary.projectedSavings, currency)}`,
      placeholder:
        'Reflect on whether your savings target felt realistic, energizing, or stretched...',
    },
    {
      key: 'qSpendingReview',
      number: '03.',
      prompt: 'How much are you actually spending?',
      contextValue: `Needs ${formatMoney(summary.pillarTotals.needs, currency)} · Wants ${formatMoney(summary.pillarTotals.wants, currency)} · Culture ${formatMoney(summary.pillarTotals.culture, currency)} · Unexpected ${formatMoney(summary.pillarTotals.unexpected, currency)}`,
      placeholder:
        'Which habits brought genuine joy? Where did autopilot or convenience spending sneak in?',
    },
    {
      key: 'qImproveNextMonth',
      number: '04.',
      prompt: 'How can you improve next month?',
      contextValue: 'Actionable adjustments for next month’s opening plan',
      placeholder:
        'Write one or two gentle, concrete adjustments for next month...',
    },
  ];

  return (
    <div className="space-y-10">
      {/* Header */}
      <section className="pb-6 border-b border-[#DED6C6] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#6B6459] mb-1">
            Step 3 of 4 · Weekly Pace &amp; Month-End Review
          </p>
          <h1 className="font-serif text-4xl font-semibold text-[#1C1917] text-balance">
            Reflections &amp; Weekly Check-In — {formatMonthLabel(monthKey)}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('print')}
          className="text-sm font-medium text-[#1C1917] underline decoration-[#284B63] underline-offset-4 hover:text-[#284B63] cursor-pointer self-start sm:self-auto"
        >
          Open Printable Report →
        </button>
      </section>

      {/* Weekly Pace Table */}
      <section aria-label="Weekly pillar tally">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
            Weekly Spending Pace
          </h2>
          <span className="text-xs font-mono tabular-nums text-[#6B6459]">
            Weekly guideline: {formatMoney(summary.weeklyAllowance, currency)}
          </span>
        </div>

        <div className="border border-[#DED6C6] bg-white rounded-md overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DED6C6] bg-[#F3EDE0]/50 text-xs font-medium text-[#6B6459]">
                <th className="py-3 px-4 whitespace-nowrap">Week</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Needs</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Wants</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Culture</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Unexpected</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Weekly Total</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Pace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DED6C6]/70 text-sm">
              {summary.weeks.map((wk) => {
                const hasAllowance = summary.weeklyAllowance > 0;
                const overPace =
                  hasAllowance && wk.total > summary.weeklyAllowance;
                return (
                  <tr key={wk.weekNumber} className="hover:bg-[#FBF8F1]">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-medium text-[#1C1917]">
                        Week {wk.weekNumber}
                      </span>
                      <span className="text-xs text-[#6B6459] ml-2">
                        {wk.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#2C5E43]">
                      {formatMoney(wk.needs, currency)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#236B6E]">
                      {formatMoney(wk.wants, currency)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#284B63]">
                      {formatMoney(wk.culture, currency)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#9A6B21]">
                      {formatMoney(wk.unexpected, currency)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#1C1917]">
                      {formatMoney(wk.total, currency)}
                    </td>
                    <td className="py-3 px-4 text-right text-xs whitespace-nowrap">
                      {wk.total === 0 ? (
                        <span className="text-[#6B6459]">No entries</span>
                      ) : !hasAllowance ? (
                        <span className="text-[#6B6459]">No plan set</span>
                      ) : overPace ? (
                        <span className="text-[#8A5E19] font-medium">
                          Above pace
                        </span>
                      ) : (
                        <span className="text-[#2C5E43] font-medium">
                          On pace
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Four Classic Kakebo Questions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
            The Four Questions of Kakebo
          </h2>

          {questions.map((q) => (
            <div
              key={q.key}
              className="border border-[#DED6C6] bg-white rounded-md p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-2">
                <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                  {q.number} {q.prompt}
                </h3>
              </div>
              <p className="text-xs font-mono tabular-nums text-[#6B6459] mb-3">
                {q.contextValue}
              </p>
              <textarea
                rows={3}
                value={monthRecord.reflection[q.key]}
                onChange={(e) => updateReflectionField(q.key, e.target.value)}
                placeholder={q.placeholder}
                className="w-full px-3.5 py-2.5 bg-[#FBF8F1] border border-[#DED6C6] rounded text-sm text-[#1C1917] leading-relaxed focus:outline-none focus:border-[#1C1917]"
              />
            </div>
          ))}
        </div>

        {/* Margin Editorial Companion */}
        <aside className="lg:col-span-4 border border-[#DED6C6] bg-white rounded-md p-6 space-y-5">
          <div className="aspect-square w-full overflow-hidden rounded border border-[#DED6C6] bg-[#F3EDE0]">
            {!emblemError ? (
              <img
                src="/src/assets/images/kakebo_ink_emblem_1797240188640.jpg"
                alt="Sumi ink enso circle on warm textured Washi paper"
                referrerPolicy="no-referrer"
                onError={() => setEmblemError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="font-serif text-2xl text-[#1C1917]/50">
                  Mindful Review
                </span>
              </div>
            )}
          </div>

          <blockquote className="py-4 border-t border-b border-[#DED6C6] font-serif italic text-xl text-[#1C1917] leading-snug">
            “Saving is not about cutting joy; it is about choosing clearly what
            deserves your resources.”
          </blockquote>

          <div className="text-xs text-[#6B6459] space-y-2 leading-relaxed">
            <p>
              Your reflections are automatically saved locally and will appear
              on your filled Printable Monthly Report whenever you print or save
              a PDF archive.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
