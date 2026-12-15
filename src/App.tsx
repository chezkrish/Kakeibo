/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { AboutAuthorModal } from './components/AboutAuthorModal';
import { LedgerView } from './components/LedgerView';
import { LogExpenseModal } from './components/LogExpenseModal';
import { MonthlyPlanView } from './components/MonthlyPlanView';
import { PrintStudioView } from './components/PrintStudioView';
import { ReflectionsView } from './components/ReflectionsView';
import { TopBar } from './components/TopBar';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import {
  buildMonthCsv,
  buildSampleMonthData,
  calculateMonthSummary,
  createEmptyMonthRecord,
  createId,
  getCurrentMonthKey,
  loadKakeboStore,
  loadUiState,
  parseImportedStore,
  saveKakeboStore,
  saveUiState,
  shiftMonthKey,
  STORAGE_KEY,
} from './lib/storage';
import type {
  CurrencyCode,
  ExpenseEntry,
  KakeboStore,
  MonthRecord,
  PillarId,
  WorkspaceView,
} from './types/kakebo';

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function App() {
  const [store, setStore] = useState<KakeboStore>(() => loadKakeboStore());
  const [activeMonthKey, setActiveMonthKey] = useState<string>(() => {
    const saved = loadUiState().activeMonthKey;
    return saved && /^\d{4}-\d{2}$/.test(saved) ? saved : getCurrentMonthKey();
  });
  const [activeView, setActiveView] = useState<WorkspaceView>(() => {
    const saved = loadUiState().activeView;
    if (saved === 'plan' || saved === 'ledger' || saved === 'reflections' || saved === 'print') {
      return saved;
    }
    return 'ledger';
  });
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ExpenseEntry | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedPrintPlanMonths, setCopiedPrintPlanMonths] = useState<Record<string, boolean>>({});

  const isFirstMount = useRef(true);

  const updateStore = (updater: KakeboStore | ((prev: KakeboStore) => KakeboStore)) => {
    setStore((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveKakeboStore(next);
      return next;
    });
  };

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    const saved = saveKakeboStore(store);
    if (!saved) {
      setNotice('Browser storage appears full or disabled. Use Backup JSON to save a copy.');
    }
  }, [store]);

  useEffect(() => {
    saveUiState({ activeMonthKey, activeView });
  }, [activeMonthKey, activeView]);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {});
    }
    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setStore(loadKakeboStore());
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const monthRecord = useMemo(() => {
    return (
      store.months[activeMonthKey] ?? createEmptyMonthRecord(activeMonthKey)
    );
  }, [store.months, activeMonthKey]);

  const previousMonthKey = useMemo(() => {
    return shiftMonthKey(activeMonthKey, -1);
  }, [activeMonthKey]);

  const previousMonthRecord = useMemo(() => {
    return store.months[previousMonthKey] ?? null;
  }, [store.months, previousMonthKey]);

  const monthExpenses = useMemo(() => {
    return store.expenses.filter((e) => e.monthKey === activeMonthKey);
  }, [store.expenses, activeMonthKey]);

  const summary = useMemo(() => {
    return calculateMonthSummary(monthRecord, monthExpenses);
  }, [monthRecord, monthExpenses]);

  const handleUpdateMonth = (updated: MonthRecord) => {
    updateStore((prev) => ({
      ...prev,
      months: {
        ...prev.months,
        [updated.monthKey]: updated,
      },
    }));
  };

  const handleSaveExpense = (payload: {
    id?: string;
    date: string;
    title: string;
    amount: number;
    pillar: PillarId;
    note?: string;
  }) => {
    const entryMonthKey = payload.date.slice(0, 7) || activeMonthKey;

    updateStore((prev) => {
      if (payload.id) {
        return {
          ...prev,
          expenses: prev.expenses.map((item) =>
            item.id === payload.id
              ? {
                  ...item,
                  monthKey: entryMonthKey,
                  date: payload.date,
                  title: payload.title,
                  amount: payload.amount,
                  pillar: payload.pillar,
                  note: payload.note,
                }
              : item,
          ),
        };
      }

      const newEntry: ExpenseEntry = {
        id: createId('exp'),
        monthKey: entryMonthKey,
        date: payload.date,
        title: payload.title,
        amount: payload.amount,
        pillar: payload.pillar,
        note: payload.note,
        createdAt: new Date().toISOString(),
      };

      return {
        ...prev,
        expenses: [newEntry, ...prev.expenses],
      };
    });

    setNotice(payload.id ? 'Entry updated.' : 'Expense recorded.');
  };

  const handleDeleteExpense = (id: string) => {
    updateStore((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((item) => item.id !== id),
    }));
    setNotice('Entry removed.');
  };

  const handleLoadSampleMonth = () => {
    const sample = buildSampleMonthData(activeMonthKey);
    updateStore((prev) => ({
      ...prev,
      months: {
        ...prev.months,
        [activeMonthKey]: sample.monthRecord,
      },
      expenses: [
        ...prev.expenses.filter((e) => e.monthKey !== activeMonthKey),
        ...sample.expenses,
      ],
    }));
    setNotice(`Sample Kakebo data loaded for ${activeMonthKey}.`);
  };

  const handleClearMonth = () => {
    updateStore((prev) => {
      const nextMonths = { ...prev.months };
      delete nextMonths[activeMonthKey];
      return {
        ...prev,
        months: nextMonths,
        expenses: prev.expenses.filter((e) => e.monthKey !== activeMonthKey),
      };
    });
    setCopiedPrintPlanMonths((prev) => {
      if (!prev[activeMonthKey]) return prev;
      const next = { ...prev };
      delete next[activeMonthKey];
      return next;
    });
    setNotice(`Cleared all entries for ${activeMonthKey}.`);
  };

  const handleExportCsv = () => {
    const csv = buildMonthCsv(activeMonthKey, monthExpenses);
    triggerDownload(`kakebo-${activeMonthKey}.csv`, csv, 'text/csv;charset=utf-8');
    setNotice(`Exported kakebo-${activeMonthKey}.csv`);
  };

  const handleExportJson = () => {
    triggerDownload(
      `kakebo-backup-${activeMonthKey}.json`,
      JSON.stringify(store, null, 2),
      'application/json',
    );
    setNotice('Downloaded JSON backup.');
  };

  const handleImportJson = (raw: string) => {
    const imported = parseImportedStore(raw);
    if (!imported) {
      setNotice('Could not import file: invalid Kakebo JSON format.');
      return;
    }
    updateStore(imported);
    setNotice('Backup restored into local browser storage.');
  };

  const hasMonthData =
    Boolean(store.months[activeMonthKey]) || monthExpenses.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F1] text-[#1C1917]">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenLogModal={() => {
          setEditingEntry(null);
          setIsLogModalOpen(true);
        }}
      />

      <WorkspaceToolbar
        monthKey={activeMonthKey}
        currency={store.currency}
        onChangeMonth={setActiveMonthKey}
        onChangeCurrency={(currency: CurrencyCode) =>
          updateStore((prev) => ({ ...prev, currency }))
        }
        onLoadSampleMonth={handleLoadSampleMonth}
        onExportCsv={handleExportCsv}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onClearMonth={handleClearMonth}
        hasMonthData={hasMonthData}
      />

      {/* Non-intrusive inline status toast */}
      {notice && (
        <div className="no-print max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="px-4 py-2.5 bg-white border border-[#DED6C6] rounded text-xs font-medium text-[#1C1917] flex items-center justify-between">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-[#6B6459] hover:text-[#1C1917] ml-4 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 print:p-0 print:max-w-none">
        {activeView === 'ledger' && (
          <LedgerView
            monthKey={activeMonthKey}
            currency={store.currency}
            monthRecord={monthRecord}
            expenses={monthExpenses}
            summary={summary}
            onOpenLogModal={() => {
              setEditingEntry(null);
              setIsLogModalOpen(true);
            }}
            onEditEntry={(entry) => {
              setEditingEntry(entry);
              setIsLogModalOpen(true);
            }}
            onDeleteEntry={handleDeleteExpense}
            onNavigate={setActiveView}
            onLoadSampleMonth={handleLoadSampleMonth}
          />
        )}

        {activeView === 'plan' && (
          <MonthlyPlanView
            monthKey={activeMonthKey}
            previousMonthKey={previousMonthKey}
            previousMonthRecord={previousMonthRecord}
            currency={store.currency}
            monthRecord={monthRecord}
            summary={summary}
            onUpdateMonth={handleUpdateMonth}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'reflections' && (
          <ReflectionsView
            monthKey={activeMonthKey}
            currency={store.currency}
            monthRecord={monthRecord}
            summary={summary}
            onUpdateMonth={handleUpdateMonth}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'print' && (
          <PrintStudioView
            monthKey={activeMonthKey}
            currency={store.currency}
            monthRecord={monthRecord}
            expenses={monthExpenses}
            summary={summary}
            step1CopiedFromPlan={Boolean(copiedPrintPlanMonths[activeMonthKey])}
            onSetStep1CopiedFromPlan={(copied) =>
              setCopiedPrintPlanMonths((prev) => ({
                ...prev,
                [activeMonthKey]: copied,
              }))
            }
            onNavigate={setActiveView}
          />
        )}
      </main>

      <footer className="no-print border-t border-[#DED6C6] bg-[#F3EDE0]/50 py-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B6459]">
          <span>
            Kakebo Ledger · Stored locally in your browser · Private by default
          </span>
          <div className="flex items-center gap-3">
            <span>Four Pillars: Needs · Wants · Culture · Unexpected</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              className="text-[#1C1917] underline decoration-[#284B63] underline-offset-4 hover:text-[#284B63] font-medium cursor-pointer"
            >
              About the Author
            </button>
          </div>
        </div>
      </footer>

      <LogExpenseModal
        isOpen={isLogModalOpen}
        monthKey={activeMonthKey}
        currency={store.currency}
        editingEntry={editingEntry}
        onClose={() => {
          setIsLogModalOpen(false);
          setEditingEntry(null);
        }}
        onSave={handleSaveExpense}
      />

      <AboutAuthorModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />
    </div>
  );
}
