import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CURRENCIES, getDaysInMonth, PILLARS } from '../lib/storage';
import type { CurrencyCode, ExpenseEntry, PillarId } from '../types/kakebo';

interface LogExpenseModalProps {
  isOpen: boolean;
  monthKey: string;
  currency: CurrencyCode;
  editingEntry: ExpenseEntry | null;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    date: string;
    title: string;
    amount: number;
    pillar: PillarId;
    note?: string;
  }) => void;
}

function getDefaultDateForMonth(monthKey: string): string {
  const now = new Date();
  const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  if (monthKey === currentKey) {
    return `${monthKey}-${String(now.getDate()).padStart(2, '0')}`;
  }
  return `${monthKey}-01`;
}

export function LogExpenseModal({
  isOpen,
  monthKey,
  currency,
  editingEntry,
  onClose,
  onSave,
}: LogExpenseModalProps) {
  const [date, setDate] = useState(getDefaultDateForMonth(monthKey));
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [pillar, setPillar] = useState<PillarId>('needs');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingEntry) {
      setDate(editingEntry.date);
      setTitle(editingEntry.title);
      setAmount(String(editingEntry.amount));
      setPillar(editingEntry.pillar);
      setNote(editingEntry.note ?? '');
    } else {
      setDate(getDefaultDateForMonth(monthKey));
      setTitle('');
      setAmount('');
      setPillar('needs');
      setNote('');
    }
    setErrorMsg('');
  }, [isOpen, editingEntry, monthKey]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const days = getDaysInMonth(monthKey);
  const minDate = `${monthKey}-01`;
  const maxDate = `${monthKey}-${String(days).padStart(2, '0')}`;
  const symbol = CURRENCIES[currency]?.symbol ?? '$';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const numericAmount = Number(amount);

    if (!cleanTitle) {
      setErrorMsg('Please enter what you spent money on.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setErrorMsg('Please enter an amount greater than zero.');
      return;
    }

    onSave({
      id: editingEntry?.id,
      date: date || minDate,
      title: cleanTitle,
      amount: Math.round(numericAmount * 100) / 100,
      pillar,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-expense-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#FBF8F1] border border-[#DED6C6] rounded-md shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#DED6C6] flex items-center justify-between">
          <h2
            id="log-expense-title"
            className="font-serif text-2xl font-semibold text-[#1C1917]"
          >
            {editingEntry ? 'Edit Ledger Entry' : 'Record Mindful Expense'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 text-[#6B6459] hover:text-[#1C1917] rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMsg && (
            <p className="text-sm text-[#7A5314] bg-[#9A6B21]/10 border border-[#9A6B21]/35 px-3 py-2 rounded">
              {errorMsg}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="expense-date"
                className="block text-xs font-medium text-[#6B6459] mb-1.5"
              >
                Date
              </label>
              <input
                id="expense-date"
                type="date"
                min={minDate}
                max={maxDate}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3 py-2 bg-white border border-[#DED6C6] rounded text-sm font-mono tabular-nums text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
              />
            </div>

            <div>
              <label
                htmlFor="expense-amount"
                className="block text-xs font-medium text-[#6B6459] mb-1.5"
              >
                Amount ({symbol})
              </label>
              <input
                id="expense-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                autoFocus
                className="w-full px-3 py-2 bg-white border border-[#DED6C6] rounded text-sm font-mono tabular-nums text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="expense-desc"
              className="block text-xs font-medium text-[#6B6459] mb-1.5"
            >
              Description
            </label>
            <input
              id="expense-desc"
              type="text"
              maxLength={120}
              placeholder="e.g. Neighborhood market groceries, museum ticket"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-3 py-2 bg-white border border-[#DED6C6] rounded text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#6B6459] mb-2">
              Choose Kakebo Pillar
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {PILLARS.map((p) => {
                const selected = pillar === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPillar(p.id)}
                    className={`text-left p-3 rounded border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-white border-[#1C1917] shadow-xs'
                        : 'bg-[#F3EDE0]/50 border-[#DED6C6] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm font-semibold ${selected ? p.textClass : 'text-[#1C1917]'}`}>
                        {p.title}
                      </span>
                      <span className="text-[11px] text-[#6B6459]">
                        {p.categoryTag}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B6459] mt-1 line-clamp-1">
                      {p.examples}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="expense-note"
              className="block text-xs font-medium text-[#6B6459] mb-1.5"
            >
              Mindful Pause Note (Optional)
            </label>
            <input
              id="expense-note"
              type="text"
              maxLength={140}
              placeholder="Was it planned, essential, or an impulse?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#DED6C6] rounded text-sm text-[#1C1917] focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#DED6C6]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#6B6459] hover:text-[#1C1917] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-[#284B63] hover:bg-[#1E3A4D] rounded transition-colors cursor-pointer"
            >
              {editingEntry ? 'Save Changes' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
