import type {
  CurrencyCode,
  CurrencyConfig,
  ExpenseEntry,
  KakeboStore,
  MonthRecord,
  MonthSummary,
  PillarId,
  PillarMeta,
  SavingsGoalItem,
  WeekRow,
} from '../types/kakebo';

export const STORAGE_KEY = 'kakebo_ledger_store_v1';
const UI_STATE_KEY = 'kakebo_ui_state_v1';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', label: 'US Dollar ($)', decimals: 2, locale: 'en-US' },
  JPY: { code: 'JPY', symbol: '¥', label: 'Japanese Yen (¥)', decimals: 0, locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', label: 'Euro (€)', decimals: 2, locale: 'en-US' },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound (£)', decimals: 2, locale: 'en-US' },
  INR: { code: 'INR', symbol: '₹', label: 'Indian Rupee (₹)', decimals: 2, locale: 'en-IN' },
};

export const PILLARS: PillarMeta[] = [
  {
    id: 'needs',
    title: 'Needs',
    categoryTag: 'Survival',
    subtitle: 'Essential daily living expenses you cannot skip.',
    examples: 'Groceries, pharmacy, transit fare, household staples',
    accentHex: '#2C5E43',
    textClass: 'text-[#2C5E43]',
    bgBarClass: 'bg-[#2C5E43]',
  },
  {
    id: 'wants',
    title: 'Wants',
    categoryTag: 'Optional',
    subtitle: 'Pleasures and comforts you choose to enjoy.',
    examples: 'Dining out, coffee, hobbies, apparel, takeout',
    accentHex: '#236B6E',
    textClass: 'text-[#236B6E]',
    bgBarClass: 'bg-[#236B6E]',
  },
  {
    id: 'culture',
    title: 'Culture',
    categoryTag: 'Enrichment',
    subtitle: 'Things that nourish your mind and curiosity.',
    examples: 'Books, museum tickets, workshops, music, films',
    accentHex: '#284B63',
    textClass: 'text-[#284B63]',
    bgBarClass: 'bg-[#284B63]',
  },
  {
    id: 'unexpected',
    title: 'Unexpected',
    categoryTag: 'Extra',
    subtitle: 'Irregular or unplanned costs outside your routine.',
    examples: 'Repairs, gifts, medical co-pays, urgent travel',
    accentHex: '#9A6B21',
    textClass: 'text-[#9A6B21]',
    bgBarClass: 'bg-[#9A6B21]',
  },
];

export const PILLAR_MAP: Record<PillarId, PillarMeta> = {
  needs: PILLARS[0],
  wants: PILLARS[1],
  culture: PILLARS[2],
  unexpected: PILLARS[3],
};

export function getCurrentMonthKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [yStr, mStr] = monthKey.split('-');
  const d = new Date(Number(yStr), Number(mStr) - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [yStr, mStr] = monthKey.split('-');
  const d = new Date(Number(yStr), Number(mStr) - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function getDaysInMonth(monthKey: string): number {
  const [yStr, mStr] = monthKey.split('-');
  return new Date(Number(yStr), Number(mStr), 0).getDate();
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.USD;
  const safe = Number.isFinite(amount) ? amount : 0;
  const absFormatted = Math.abs(safe).toLocaleString(cfg.locale, {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  });
  return safe < 0 ? `-${cfg.symbol}${absFormatted}` : `${cfg.symbol}${absFormatted}`;
}

export function formatAmountInput(amount: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.USD;
  if (!Number.isFinite(amount) || amount <= 0) return '';
  const hasFraction = Math.round(amount * 100) % 100 !== 0;
  return amount.toLocaleString(cfg.locale, {
    minimumFractionDigits: hasFraction ? Math.min(2, cfg.decimals) : 0,
    maximumFractionDigits: cfg.decimals,
  });
}

export function parseAmountInput(raw: string): number {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) return 0;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function createEmptyMonthRecord(monthKey: string): MonthRecord {
  return {
    monthKey,
    income: 0,
    savingsGoal: 0,
    savingsItems: [],
    fixedExpenses: [],
    reflection: {
      qAvailable: '',
      qSaveTarget: '',
      qSpendingReview: '',
      qImproveNextMonth: '',
    },
    updatedAt: new Date().toISOString(),
  };
}

export function getNormalizedSavingsItems(monthRecord: MonthRecord): SavingsGoalItem[] {
  if (Array.isArray(monthRecord.savingsItems)) {
    return monthRecord.savingsItems;
  }
  const legacyGoal = Math.max(0, Number(monthRecord.savingsGoal) || 0);
  if (legacyGoal > 0) {
    return [
      {
        id: 'legacy_savings_goal',
        label: 'Monthly Savings Target',
        amount: legacyGoal,
      },
    ];
  }
  return [];
}

export function hasMonthlyPlanData(monthRecord: MonthRecord): boolean {
  const income = Math.max(0, Number(monthRecord.income) || 0);
  if (income > 0) return true;
  if (monthRecord.fixedExpenses.length > 0) return true;
  if (getNormalizedSavingsItems(monthRecord).length > 0) return true;
  return false;
}

export function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function copyPlanItems<T extends { id: string; label: string; amount: number }>(
  source: T[],
  existing: T[],
  prefix: string,
  mode: 'replace' | 'append-missing',
): { items: T[]; addedCount: number } {
  const cloneWithFreshId = (item: T): T => ({
    ...item,
    id: createId(prefix),
    amount: Math.max(0, Number(item.amount) || 0),
  });

  if (mode === 'replace') {
    const cloned = source.map(cloneWithFreshId);
    return { items: cloned, addedCount: cloned.length };
  }

  const existingLabels = new Set(
    existing.map((item) => item.label.trim().toLowerCase()),
  );
  const toAdd = source
    .filter((item) => !existingLabels.has(item.label.trim().toLowerCase()))
    .map(cloneWithFreshId);

  return {
    items: [...existing, ...toAdd],
    addedCount: toAdd.length,
  };
}

export function reorderPlanItems<T extends { id: string }>(
  items: T[],
  fromId: string,
  toId: string,
): T[] {
  if (fromId === toId) return items;
  const fromIndex = items.findIndex((item) => item.id === fromId);
  const toIndex = items.findIndex((item) => item.id === toId);
  if (fromIndex === -1 || toIndex === -1) return items;

  const next = items.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function movePlanItemByOffset<T extends { id: string }>(
  items: T[],
  id: string,
  offset: -1 | 1,
): T[] {
  const fromIndex = items.findIndex((item) => item.id === id);
  if (fromIndex === -1) return items;
  const toIndex = fromIndex + offset;
  if (toIndex < 0 || toIndex >= items.length) return items;

  const next = items.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function loadKakeboStore(): KakeboStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        version: 1,
        currency: 'USD',
        months: {},
        expenses: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<KakeboStore>;
    return {
      version: 1,
      currency: parsed.currency && CURRENCIES[parsed.currency] ? parsed.currency : 'USD',
      months: parsed.months && typeof parsed.months === 'object' ? parsed.months : {},
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
    };
  } catch {
    return {
      version: 1,
      currency: 'USD',
      months: {},
      expenses: [],
    };
  }
}


export function loadUiState(): { activeMonthKey?: string; activeView?: string } {
  try {
    const raw = localStorage.getItem(UI_STATE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as { activeMonthKey?: string; activeView?: string };
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveUiState(state: { activeMonthKey: string; activeView: string }): void {
  try {
    localStorage.setItem(UI_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function saveKakeboStore(store: KakeboStore): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function getWeekNumberFromDate(dateStr: string): number {
  const parts = dateStr.split('-');
  const day = Number(parts[2] || 1);
  if (day <= 7) return 1;
  if (day <= 14) return 2;
  if (day <= 21) return 3;
  if (day <= 28) return 4;
  return 5;
}

export function calculateMonthSummary(
  monthRecord: MonthRecord,
  monthExpenses: ExpenseEntry[],
): MonthSummary {
  const daysInMonth = getDaysInMonth(monthRecord.monthKey);
  const totalIncome = Math.max(0, Number(monthRecord.income) || 0);
  const totalFixed = monthRecord.fixedExpenses.reduce(
    (sum, item) => sum + Math.max(0, Number(item.amount) || 0),
    0,
  );
  const savingsItems = getNormalizedSavingsItems(monthRecord);
  const savingsGoal =
    savingsItems.length > 0
      ? savingsItems.reduce(
          (sum, item) => sum + Math.max(0, Number(item.amount) || 0),
          0,
        )
      : Math.max(0, Number(monthRecord.savingsGoal) || 0);
  const availableSpend = totalIncome - totalFixed - savingsGoal;

  const pillarTotals: Record<PillarId, number> = {
    needs: 0,
    wants: 0,
    culture: 0,
    unexpected: 0,
  };

  const weekRanges = [
    { weekNumber: 1, label: 'Days 1–7' },
    { weekNumber: 2, label: 'Days 8–14' },
    { weekNumber: 3, label: 'Days 15–21' },
    { weekNumber: 4, label: 'Days 22–28' },
    { weekNumber: 5, label: `Days 29–${daysInMonth}` },
  ];

  const weeks: WeekRow[] = weekRanges.map((w) => ({
    weekNumber: w.weekNumber,
    label: w.label,
    needs: 0,
    wants: 0,
    culture: 0,
    unexpected: 0,
    total: 0,
  }));

  let totalSpent = 0;

  for (const entry of monthExpenses) {
    const amt = Math.max(0, Number(entry.amount) || 0);
    totalSpent += amt;
    if (entry.pillar in pillarTotals) {
      pillarTotals[entry.pillar] += amt;
    }
    const wkIdx = Math.min(4, Math.max(0, getWeekNumberFromDate(entry.date) - 1));
    const wk = weeks[wkIdx];
    wk[entry.pillar] += amt;
    wk.total += amt;
  }

  const remainingBalance = availableSpend - totalSpent;
  const projectedSavings = totalIncome - totalFixed - totalSpent;
  const dailyAllowance = availableSpend > 0 ? availableSpend / daysInMonth : 0;
  const weeklyAllowance = availableSpend > 0 ? availableSpend / 4.33 : 0;

  return {
    totalIncome,
    totalFixed,
    savingsGoal,
    availableSpend,
    totalSpent,
    remainingBalance,
    projectedSavings,
    dailyAllowance,
    weeklyAllowance,
    daysInMonth,
    pillarTotals,
    weeks,
    isOverBudget: availableSpend > 0 && remainingBalance < 0,
  };
}

export function buildSampleMonthData(monthKey: string): {
  monthRecord: MonthRecord;
  expenses: ExpenseEntry[];
} {
  const days = getDaysInMonth(monthKey);
  const clampDay = (d: number) => String(Math.min(days, Math.max(1, d))).padStart(2, '0');
  const nowIso = new Date().toISOString();

  const monthRecord: MonthRecord = {
    monthKey,
    income: 4200,
    savingsGoal: 750,
    savingsItems: [
      { id: createId('sav'), label: 'Emergency Reserve', amount: 450 },
      { id: createId('sav'), label: 'Travel & Experiences Fund', amount: 200 },
      { id: createId('sav'), label: 'Long-Term Investments', amount: 100 },
    ],
    fixedExpenses: [
      { id: createId('fix'), label: 'Apartment Rent', amount: 1450 },
      { id: createId('fix'), label: 'Electricity, Gas & Fiber', amount: 195 },
      { id: createId('fix'), label: 'Monthly Transit Pass', amount: 85 },
    ],
    reflection: {
      qAvailable:
        'After rent, utilities, and transit ($1,730), I started the month with $2,470 before setting aside savings.',
      qSaveTarget:
        'Committed to setting $750 aside on payday so $1,720 remained for variable four-pillar spending.',
      qSpendingReview:
        'Coffee and impulse lunches crept up in Week 2; home-cooked weekday dinners kept Needs steady.',
      qImproveNextMonth:
        'Keep a 24-hour pause list before ordering books or takeout on Wednesdays.',
    },
    updatedAt: nowIso,
  };

  const sampleItems: Array<{
    day: number;
    title: string;
    amount: number;
    pillar: PillarId;
    note?: string;
  }> = [
    { day: 2, title: 'Neighborhood Market Groceries', amount: 84.5, pillar: 'needs', note: 'Planned weekly meal prep' },
    { day: 3, title: 'Art Museum Exhibition Ticket', amount: 22.0, pillar: 'culture' },
    { day: 5, title: 'Pour-Over Coffee & Pastry', amount: 11.4, pillar: 'wants', note: 'Paused first, deliberate treat' },
    { day: 8, title: 'Pharmacy & Household Soap', amount: 31.2, pillar: 'needs' },
    { day: 10, title: 'Paperback Essay Collection', amount: 18.0, pillar: 'culture' },
    { day: 12, title: 'Ramen Dinner with Friends', amount: 46.0, pillar: 'wants' },
    { day: 14, title: 'Bicycle Brake Cable Repair', amount: 38.0, pillar: 'unexpected', note: 'Urgent safety repair' },
    { day: 17, title: 'Fresh Produce & Rice', amount: 72.8, pillar: 'needs' },
    { day: 21, title: 'Colleague Farewell Gift', amount: 25.0, pillar: 'unexpected' },
    { day: 24, title: 'Independent Cinema Matinee', amount: 15.5, pillar: 'culture' },
  ];

  const expenses: ExpenseEntry[] = sampleItems.map((item) => ({
    id: createId('exp'),
    monthKey,
    date: `${monthKey}-${clampDay(item.day)}`,
    title: item.title,
    amount: item.amount,
    pillar: item.pillar,
    note: item.note,
    createdAt: nowIso,
  }));

  return { monthRecord, expenses };
}

export function parseImportedStore(rawJson: string): KakeboStore | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<KakeboStore>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.months || typeof parsed.months !== 'object') return null;
    if (!Array.isArray(parsed.expenses)) return null;

    const currency: CurrencyCode =
      parsed.currency && CURRENCIES[parsed.currency] ? parsed.currency : 'USD';

    return {
      version: 1,
      currency,
      months: parsed.months,
      expenses: parsed.expenses.filter(
        (e): e is ExpenseEntry =>
          Boolean(e && typeof e.id === 'string' && typeof e.monthKey === 'string' && typeof e.amount === 'number'),
      ),
    };
  } catch {
    return null;
  }
}

export function buildMonthCsv(
  monthKey: string,
  expenses: ExpenseEntry[],
): string {
  const header = ['Date', 'Pillar', 'Description', 'Amount', 'Mindful Note'];
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const rows = expenses
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => [
      e.date,
      PILLAR_MAP[e.pillar]?.title ?? e.pillar,
      escape(e.title),
      String(e.amount),
      escape(e.note ?? ''),
    ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
