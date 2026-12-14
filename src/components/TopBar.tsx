import { Plus } from 'lucide-react';
import type { WorkspaceView } from '../types/kakebo';

interface TopBarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  onOpenLogModal: () => void;
}

const NAV_ITEMS: Array<{ id: WorkspaceView; label: string }> = [
  { id: 'plan', label: '1. Monthly Plan' },
  { id: 'ledger', label: '2. Ledger' },
  { id: 'reflections', label: '3. Reflections' },
  { id: 'print', label: '4. Print Studio' },
];

export function TopBar({
  activeView,
  onSelectView,
  onOpenLogModal,
}: TopBarProps) {
  return (
    <header className="no-print border-b border-[#DED6C6] bg-[#FBF8F1]/95 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (single line) */}
        <button
          type="button"
          onClick={() => onSelectView('ledger')}
          className="font-serif text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#284B63]"
        >
          Kakebo Ledger
        </button>

        {/* Zone 2: 4 single-line navigation links */}
        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#284B63] ${
                  isActive
                    ? 'border-[#284B63] text-[#1C1917]'
                    : 'border-transparent text-[#6B6459] hover:text-[#1C1917]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenLogModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#284B63] hover:bg-[#1E3A4D] rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#284B63]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Log Expense</span>
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile sections"
        className="md:hidden border-t border-[#DED6C6] px-4 flex items-center justify-between gap-2 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`py-2.5 px-2 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-[#284B63] text-[#1C1917]'
                  : 'border-transparent text-[#6B6459]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
