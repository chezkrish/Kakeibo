import { useRef, useState } from 'react';
import { GripVertical, Trash2 } from 'lucide-react';
import { CURRENCIES } from '../lib/storage';
import type { CurrencyCode } from '../types/kakebo';
import { CurrencyAmountInput } from './CurrencyAmountInput';

export interface PlanListItem {
  id: string;
  label: string;
  amount: number;
}

interface EditablePlanListProps {
  items: PlanListItem[];
  currency: CurrencyCode;
  sectionName: string;
  accentVariant: 'indigo' | 'pine';
  fallbackLabel: string;
  onUpdateLabel: (id: string, nextLabel: string) => void;
  onUpdateAmount: (id: string, nextAmount: number) => void;
  onRemove: (id: string) => void;
  onReorder: (fromId: string, toId: string) => void;
  onMoveOffset: (id: string, offset: -1 | 1) => void;
}

interface PlanRowProps {
  item: PlanListItem;
  index: number;
  currency: CurrencyCode;
  sectionName: string;
  accentVariant: 'indigo' | 'pine';
  fallbackLabel: string;
  isDragging: boolean;
  isDragOver: boolean;
  onDragStartItem: (id: string) => void;
  onDragOverItem: (id: string) => void;
  onDropOnItem: (targetId: string, transferredId?: string) => void;
  onDragEndItem: () => void;
  onUpdateLabel: (id: string, nextLabel: string) => void;
  onUpdateAmount: (id: string, nextAmount: number) => void;
  onRemove: (id: string) => void;
  onMoveOffset: (id: string, offset: -1 | 1) => void;
}

function PlanRow({
  item,
  index,
  currency,
  sectionName,
  accentVariant,
  fallbackLabel,
  isDragging,
  isDragOver,
  onDragStartItem,
  onDragOverItem,
  onDropOnItem,
  onDragEndItem,
  onUpdateLabel,
  onUpdateAmount,
  onRemove,
  onMoveOffset,
}: PlanRowProps) {
  const rowRef = useRef<HTMLLIElement | null>(null);

  const focusBorderClass =
    accentVariant === 'pine'
      ? 'focus:border-[#2C5E43]'
      : 'focus:border-[#284B63]';

  const amountTextClass =
    accentVariant === 'pine'
      ? 'text-[#2C5E43] font-medium'
      : 'text-[#1C1917]';

  const dropIndicatorClass = isDragOver
    ? accentVariant === 'pine'
      ? 'bg-[#F3EDE0]/80 ring-1 ring-[#2C5E43]'
      : 'bg-[#F3EDE0]/80 ring-1 ring-[#284B63]'
    : '';

  return (
    <li
      ref={rowRef}
      data-testid={`plan-row-${item.id}`}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        onDragOverItem(item.id);
      }}
      onDrop={(e) => {
        e.preventDefault();
        const transferredId = e.dataTransfer.getData('text/plain') || undefined;
        onDropOnItem(item.id, transferredId);
      }}
      className={`py-2 px-1 -mx-1 rounded flex items-center gap-2 transition-colors ${
        isDragging ? 'opacity-45 bg-[#F3EDE0]/50' : ''
      } ${dropIndicatorClass}`}
    >
      <button
        type="button"
        draggable
        aria-label={`Reorder ${item.label || fallbackLabel} in ${sectionName}. Drag or use up and down arrow keys.`}
        title="Drag to reorder (or use Up/Down arrows)"
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', item.id);
          if (rowRef.current && e.dataTransfer.setDragImage) {
            e.dataTransfer.setDragImage(rowRef.current, 24, 20);
          }
          onDragStartItem(item.id);
        }}
        onDragEnd={onDragEndItem}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            onMoveOffset(item.id, -1);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            onMoveOffset(item.id, 1);
          }
        }}
        className="p-1 text-[#6B6459]/75 hover:text-[#1C1917] cursor-grab active:cursor-grabbing shrink-0 rounded focus-visible:outline-2 focus-visible:outline-[#284B63]"
      >
        <GripVertical className="w-4 h-4" aria-hidden="true" />
      </button>

      <input
        type="text"
        maxLength={80}
        aria-label={`${sectionName} item ${index + 1} name`}
        value={item.label}
        placeholder={fallbackLabel}
        onChange={(e) => onUpdateLabel(item.id, e.target.value)}
        onBlur={(e) => {
          const trimmed = e.target.value.trim();
          onUpdateLabel(item.id, trimmed || fallbackLabel);
        }}
        className={`flex-1 min-w-0 px-2 py-1.5 bg-[#FBF8F1]/40 border border-transparent hover:border-[#DED6C6] focus:bg-white ${focusBorderClass} rounded text-sm text-[#1C1917] focus:outline-none transition-colors`}
      />

      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-xs text-[#6B6459] font-mono">
          {CURRENCIES[currency]?.symbol ?? '$'}
        </span>
        <CurrencyAmountInput
          value={item.amount}
          currency={currency}
          ariaLabel={`${item.label || fallbackLabel} amount`}
          placeholder="0.00"
          onValueChange={(nextNum) => onUpdateAmount(item.id, nextNum)}
          className={`w-32 sm:w-36 px-2.5 py-1.5 bg-[#FBF8F1] border border-[#DED6C6] rounded text-right text-sm font-mono tabular-nums ${amountTextClass} focus:outline-none ${focusBorderClass}`}
        />
        <button
          type="button"
          aria-label={`Remove ${item.label || fallbackLabel}`}
          onClick={() => onRemove(item.id)}
          className="p-1.5 text-[#6B6459] hover:text-[#8A5E19] cursor-pointer rounded"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </li>
  );
}

export function EditablePlanList({
  items,
  currency,
  sectionName,
  accentVariant,
  fallbackLabel,
  onUpdateLabel,
  onUpdateAmount,
  onRemove,
  onReorder,
  onMoveOffset,
}: EditablePlanListProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  return (
    <ul className="divide-y divide-[#DED6C6]/70">
      {items.map((item, index) => (
        <PlanRow
          key={item.id}
          item={item}
          index={index}
          currency={currency}
          sectionName={sectionName}
          accentVariant={accentVariant}
          fallbackLabel={fallbackLabel}
          isDragging={draggingId === item.id}
          isDragOver={dragOverId === item.id && draggingId !== item.id}
          onDragStartItem={(id) => setDraggingId(id)}
          onDragOverItem={(id) => {
            if (draggingId && draggingId !== id) {
              setDragOverId(id);
            }
          }}
          onDropOnItem={(targetId, transferredId) => {
            const sourceId = draggingId ?? transferredId ?? null;
            if (sourceId && sourceId !== targetId) {
              onReorder(sourceId, targetId);
            }
            setDraggingId(null);
            setDragOverId(null);
          }}
          onDragEndItem={() => {
            setDraggingId(null);
            setDragOverId(null);
          }}
          onUpdateLabel={onUpdateLabel}
          onUpdateAmount={onUpdateAmount}
          onRemove={onRemove}
          onMoveOffset={onMoveOffset}
        />
      ))}
    </ul>
  );
}
