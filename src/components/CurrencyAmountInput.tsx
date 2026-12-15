import { useEffect, useState } from 'react';
import { formatAmountInput, parseAmountInput } from '../lib/storage';
import type { CurrencyCode } from '../types/kakebo';

interface CurrencyAmountInputProps {
  id?: string;
  value: number;
  currency: CurrencyCode;
  onValueChange: (nextValue: number) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  required?: boolean;
  autoFocus?: boolean;
}

export function CurrencyAmountInput({
  id,
  value,
  currency,
  onValueChange,
  placeholder = '0.00',
  ariaLabel,
  className = '',
  required = false,
  autoFocus = false,
}: CurrencyAmountInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (isFocused && parseAmountInput(draft) !== value) {
      setDraft(formatAmountInput(value, currency));
    }
  }, [value, currency, isFocused, draft]);

  const displayValue = isFocused
    ? draft
    : formatAmountInput(value, currency);

  return (
    <input
      id={id}
      type="text"
      inputMode="decimal"
      aria-label={ariaLabel}
      value={displayValue}
      placeholder={placeholder}
      required={required}
      autoFocus={autoFocus}
      onFocus={() => {
        setDraft(value > 0 ? formatAmountInput(value, currency) : '');
        setIsFocused(true);
      }}
      onBlur={() => {
        setIsFocused(false);
      }}
      onChange={(e) => {
        const raw = e.target.value;
        // Allow digits, commas, and at most one decimal point
        const sanitized = raw.replace(/[^0-9.,]/g, '');
        setDraft(sanitized);
        const numeric = parseAmountInput(sanitized);
        onValueChange(numeric);
      }}
      className={className}
    />
  );
}
