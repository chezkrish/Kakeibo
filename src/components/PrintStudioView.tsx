import { useState } from 'react';
import { Printer } from 'lucide-react';
import { formatMonthLabel } from '../lib/storage';
import type {
  CurrencyCode,
  ExpenseEntry,
  MonthRecord,
  MonthSummary,
  PaperSize,
  PrintMode,
  WorkspaceView,
} from '../types/kakebo';
import { PrintableSheets, type SheetSelection } from './PrintableSheets';

interface PrintStudioViewProps {
  monthKey: string;
  currency: CurrencyCode;
  monthRecord: MonthRecord;
  expenses: ExpenseEntry[];
  summary: MonthSummary;
  step1CopiedFromPlan: boolean;
  onSetStep1CopiedFromPlan: (copied: boolean) => void;
  onNavigate: (view: WorkspaceView) => void;
}

export function PrintStudioView({
  monthKey,
  currency,
  monthRecord,
  expenses,
  summary,
  step1CopiedFromPlan,
  onSetStep1CopiedFromPlan,
  onNavigate,
}: PrintStudioViewProps) {
  const [printMode, setPrintMode] = useState<PrintMode>('blank');
  const [paperSize, setPaperSize] = useState<PaperSize>('a4');
  const [selection, setSelection] = useState<SheetSelection>({
    monthlyPlan: true,
    dailyLog: true,
    reflectionsAndSummary: true,
  });

  const toggleSheet = (key: keyof SheetSelection) => {
    setSelection((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.monthlyPlan && !next.dailyLog && !next.reflectionsAndSummary) {
        return prev; // keep at least one sheet active
      }
      return next;
    });
  };

  return (
    <div className="space-y-8">
      {/* Studio Controls (hidden during printing) */}
      <section className="no-print space-y-6 pb-6 border-b border-[#DED6C6]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#6B6459] mb-1">
              Step 4 of 4 · Print Studio · Paper &amp; PDF Edition
            </p>
            <h1 className="font-serif text-4xl font-semibold text-[#1C1917] text-balance">
              Printable Kakebo Pages — {formatMonthLabel(monthKey)}
            </h1>
            <p className="text-sm text-[#6B6459] mt-1 max-w-2xl">
              Print clean blank worksheets to journal by hand with pen and
              paper, or print a filled archival report of your digital ledger.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#284B63] hover:bg-[#1E3A4D] text-white text-sm font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print / Save as PDF</span>
          </button>
        </div>

        {/* Configuration Strip */}
        <div className="border border-[#DED6C6] bg-white rounded-md p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Mode */}
          <div className="lg:col-span-4">
            <span className="block text-xs font-medium text-[#6B6459] mb-2">
              Template Mode
            </span>
            <div className="inline-flex p-1 bg-[#F3EDE0] rounded w-full">
              <button
                type="button"
                onClick={() => setPrintMode('blank')}
                className={`flex-1 py-1.5 px-3 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  printMode === 'blank'
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#6B6459] hover:text-[#1C1917]'
                }`}
              >
                Blank Templates
              </button>
              <button
                type="button"
                onClick={() => setPrintMode('filled')}
                className={`flex-1 py-1.5 px-3 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  printMode === 'filled'
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#6B6459] hover:text-[#1C1917]'
                }`}
              >
                Filled Monthly Report
              </button>
            </div>
          </div>

          {/* Paper Size */}
          <div className="lg:col-span-3">
            <span className="block text-xs font-medium text-[#6B6459] mb-2">
              Paper Size
            </span>
            <div className="inline-flex p-1 bg-[#F3EDE0] rounded w-full">
              <button
                type="button"
                onClick={() => setPaperSize('a4')}
                className={`flex-1 py-1.5 px-3 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  paperSize === 'a4'
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#6B6459] hover:text-[#1C1917]'
                }`}
              >
                A4 (210 × 297 mm)
              </button>
              <button
                type="button"
                onClick={() => setPaperSize('letter')}
                className={`flex-1 py-1.5 px-3 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  paperSize === 'letter'
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#6B6459] hover:text-[#1C1917]'
                }`}
              >
                US Letter
              </button>
            </div>
          </div>

          {/* Included Sheets */}
          <div className="lg:col-span-5">
            <span className="block text-xs font-medium text-[#6B6459] mb-2">
              Sheets Included in Booklet
            </span>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#1C1917]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selection.monthlyPlan}
                  onChange={() => toggleSheet('monthlyPlan')}
                  className="accent-[#284B63] w-4 h-4"
                />
                <span>Step 1 · Monthly Plan</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selection.dailyLog}
                  onChange={() => toggleSheet('dailyLog')}
                  className="accent-[#284B63] w-4 h-4"
                />
                <span>Step 2 · Daily Expense Log</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selection.reflectionsAndSummary}
                  onChange={() => toggleSheet('reflectionsAndSummary')}
                  className="accent-[#284B63] w-4 h-4"
                />
                <span>Step 3 · Weekly Tally &amp; Reflections</span>
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* Live Preview & Print Output Container */}
      <section className="print-only-container">
        <PrintableSheets
          mode={printMode}
          paperSize={paperSize}
          selection={selection}
          monthKey={monthKey}
          currency={currency}
          monthRecord={monthRecord}
          expenses={expenses}
          summary={summary}
          step1CopiedFromPlan={step1CopiedFromPlan}
          onCopyStep1FromPlan={() => onSetStep1CopiedFromPlan(true)}
          onResetStep1ToBlank={() => onSetStep1CopiedFromPlan(false)}
          onNavigate={onNavigate}
        />
      </section>
    </div>
  );
}
