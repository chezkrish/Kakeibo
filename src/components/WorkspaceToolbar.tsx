import { useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { CURRENCIES, formatMonthLabel, shiftMonthKey } from '../lib/storage';
import type { CurrencyCode } from '../types/kakebo';

interface WorkspaceToolbarProps {
  monthKey: string;
  currency: CurrencyCode;
  onChangeMonth: (nextMonthKey: string) => void;
  onChangeCurrency: (nextCurrency: CurrencyCode) => void;
  onLoadSampleMonth: () => void;
  onExportCsv: () => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => void;
  onClearMonth: () => void;
  hasMonthData: boolean;
}

export function WorkspaceToolbar({
  monthKey,
  currency,
  onChangeMonth,
  onChangeCurrency,
  onLoadSampleMonth,
  onExportCsv,
  onExportJson,
  onImportJson,
  onClearMonth,
  hasMonthData,
}: WorkspaceToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="no-print border-b border-[#DED6C6] bg-[#F3EDE0]/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Month Switcher */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => onChangeMonth(shiftMonthKey(monthKey, -1))}
            className="p-2 border border-[#DED6C6] bg-[#FBF8F1] hover:bg-white rounded text-[#1C1917] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#284B63]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <label className="relative inline-flex items-center cursor-pointer">
            <span className="sr-only">Select month</span>
            <input
              type="month"
              value={monthKey}
              onChange={(e) => {
                if (e.target.value) onChangeMonth(e.target.value);
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              id="kakebo-month-picker"
            />
            <span className="px-3 py-1.5 border border-[#DED6C6] bg-[#FBF8F1] hover:bg-white rounded text-sm font-medium text-[#1C1917] whitespace-nowrap transition-colors">
              {formatMonthLabel(monthKey)}
            </span>
          </label>

          <button
            type="button"
            aria-label="Next month"
            onClick={() => onChangeMonth(shiftMonthKey(monthKey, 1))}
            className="p-2 border border-[#DED6C6] bg-[#FBF8F1] hover:bg-white rounded text-[#1C1917] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#284B63]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Currency & Local Backup Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <label className="flex items-center gap-2 text-xs text-[#6B6459]">
            <span className="hidden sm:inline">Currency</span>
            <select
              aria-label="Select currency"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
              className="px-2.5 py-1.5 border border-[#DED6C6] bg-[#FBF8F1] rounded text-xs font-medium text-[#1C1917] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#284B63]"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>
          </label>

          <span aria-hidden="true" className="text-[#DED6C6] hidden sm:inline">
            |
          </span>

          <button
            type="button"
            onClick={onLoadSampleMonth}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#DED6C6] bg-[#FBF8F1] hover:bg-white rounded text-xs font-medium text-[#1C1917] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#9A6B21]" aria-hidden="true" />
            <span>Load Sample Month</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#DED6C6] bg-[#FBF8F1] hover:bg-white rounded text-xs font-medium text-[#1C1917] transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#6B6459]" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#DED6C6] bg-[#FBF8F1] hover:bg-white rounded text-xs font-medium text-[#1C1917] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#6B6459]" aria-hidden="true" />
            <span>Backup JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#DED6C6] bg-[#FBF8F1] hover:bg-white rounded text-xs font-medium text-[#1C1917] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#6B6459]" aria-hidden="true" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileSelect}
            className="hidden"
          />

          {hasMonthData && (
            confirmClear ? (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearMonth();
                    setConfirmClear(false);
                  }}
                  className="px-2.5 py-1.5 bg-[#8A5E19] hover:bg-[#704B12] text-white rounded text-xs font-medium whitespace-nowrap cursor-pointer"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-1.5 text-xs text-[#6B6459] hover:text-[#1C1917] whitespace-nowrap cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#DED6C6] bg-[#FBF8F1] hover:border-[#8A5E19] hover:text-[#8A5E19] rounded text-xs font-medium text-[#6B6459] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear Month</span>
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
