import { Transaction } from '../types/transaction';
import {
  formatMonthLabel,
  getCurrentMonthKey,
  getTodayDateKey,
  getTransactionDateKey,
} from './formatters';

export interface FinanceSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  savings: number;
  todayIncome: number;
  todayExpenses: number;
  monthIncome: number;
  monthExpenses: number;
}

export interface CategoryTotal {
  category: string;
  total: number;
  count: number;
  percentage: number;
}

export interface MonthlySummaryPoint {
  monthKey: string;
  label: string;
  income: number;
  expense: number;
  savings: number;
}

export const calculateFinanceSummary = (
  transactions: Transaction[]
): FinanceSummary => {
  const todayKey = getTodayDateKey();
  const currentMonthKey = getCurrentMonthKey();

  let totalIncome = 0;
  let totalExpenses = 0;
  let todayIncome = 0;
  let todayExpenses = 0;
  let monthIncome = 0;
  let monthExpenses = 0;

  for (const tx of transactions) {
    const dateKey = getTransactionDateKey(tx.date);
    const monthKey = dateKey.slice(0, 7);

    if (tx.type === 'income') {
      totalIncome += tx.amount;
      if (dateKey === todayKey) {
        todayIncome += tx.amount;
      }
      if (monthKey === currentMonthKey) {
        monthIncome += tx.amount;
      }
    } else {
      totalExpenses += tx.amount;
      if (dateKey === todayKey) {
        todayExpenses += tx.amount;
      }
      if (monthKey === currentMonthKey) {
        monthExpenses += tx.amount;
      }
    }
  }

  const balance = totalIncome - totalExpenses;
  const savings = totalIncome - totalExpenses;

  return {
    totalIncome,
    totalExpenses,
    balance,
    savings,
    todayIncome,
    todayExpenses,
    monthIncome,
    monthExpenses,
  };
};

export const calculateCategoryTotals = (
  transactions: Transaction[],
  type: 'income' | 'expense',
  monthKey?: string
): CategoryTotal[] => {
  const map = new Map<string, { total: number; count: number }>();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== type) {
      continue;
    }
    if (monthKey && getTransactionDateKey(tx.date).slice(0, 7) !== monthKey) {
      continue;
    }

    grandTotal += tx.amount;
    const prev = map.get(tx.category) ?? { total: 0, count: 0 };
    map.set(tx.category, {
      total: prev.total + tx.amount,
      count: prev.count + 1,
    });
  }

  return Array.from(map.entries())
    .map(([category, stats]) => ({
      category,
      total: stats.total,
      count: stats.count,
      percentage: grandTotal > 0 ? (stats.total / grandTotal) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);
};

export const calculateMonthlySeries = (
  transactions: Transaction[]
): MonthlySummaryPoint[] => {
  const map = new Map<string, { income: number; expense: number }>();

  for (const tx of transactions) {
    const monthKey = getTransactionDateKey(tx.date).slice(0, 7);
    const prev = map.get(monthKey) ?? { income: 0, expense: 0 };

    if (tx.type === 'income') {
      prev.income += tx.amount;
    } else {
      prev.expense += tx.amount;
    }

    map.set(monthKey, prev);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, totals]) => ({
      monthKey,
      label: formatMonthLabel(monthKey),
      income: totals.income,
      expense: totals.expense,
      savings: totals.income - totals.expense,
    }));
};

export const getAvailableMonthKeys = (transactions: Transaction[]): string[] => {
  const keys = new Set<string>([getCurrentMonthKey()]);
  for (const tx of transactions) {
    keys.add(getTransactionDateKey(tx.date).slice(0, 7));
  }
  return Array.from(keys).sort((a, b) => b.localeCompare(a));
};
