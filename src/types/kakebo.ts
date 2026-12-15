export type CurrencyCode = 'USD' | 'JPY' | 'EUR' | 'GBP' | 'INR';

export type PillarId = 'needs' | 'wants' | 'culture' | 'unexpected';

export type WorkspaceView = 'ledger' | 'plan' | 'reflections' | 'print';

export type PaperSize = 'a4' | 'letter';

export type PrintMode = 'blank' | 'filled';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  decimals: number;
  locale: string;
}

export interface PillarMeta {
  id: PillarId;
  title: string;
  categoryTag: string;
  subtitle: string;
  examples: string;
  accentHex: string;
  textClass: string;
  bgBarClass: string;
}

export interface FixedExpenseItem {
  id: string;
  label: string;
  amount: number;
}

export interface SavingsGoalItem {
  id: string;
  label: string;
  amount: number;
}

export interface ExpenseEntry {
  id: string;
  monthKey: string; // YYYY-MM
  date: string; // YYYY-MM-DD
  title: string;
  amount: number;
  pillar: PillarId;
  note?: string;
  createdAt: string;
}

export interface MonthlyReflection {
  qAvailable: string;
  qSaveTarget: string;
  qSpendingReview: string;
  qImproveNextMonth: string;
}

export interface MonthRecord {
  monthKey: string; // YYYY-MM
  income: number;
  savingsGoal: number;
  savingsItems?: SavingsGoalItem[];
  fixedExpenses: FixedExpenseItem[];
  reflection: MonthlyReflection;
  updatedAt: string;
}

export interface KakeboStore {
  version: number;
  currency: CurrencyCode;
  months: Record<string, MonthRecord>;
  expenses: ExpenseEntry[];
}

export interface WeekRow {
  weekNumber: number;
  label: string;
  needs: number;
  wants: number;
  culture: number;
  unexpected: number;
  total: number;
}

export interface MonthSummary {
  totalIncome: number;
  totalFixed: number;
  savingsGoal: number;
  availableSpend: number;
  totalSpent: number;
  remainingBalance: number;
  projectedSavings: number;
  dailyAllowance: number;
  weeklyAllowance: number;
  daysInMonth: number;
  pillarTotals: Record<PillarId, number>;
  weeks: WeekRow[];
  isOverBudget: boolean;
}
