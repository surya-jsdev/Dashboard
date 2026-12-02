import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Transaction } from '../src/types/transaction';
import {
  calculateCategoryTotals,
  calculateFinanceSummary,
  calculateMonthlySeries,
} from '../src/utils/calculations';
import { getCurrentMonthKey, getTodayDateKey } from '../src/utils/formatters';

describe('Financial calculations', () => {
  it('computes balance, savings, today, current month, category totals, and monthly series', () => {
    const today = getTodayDateKey();
    const currentMonth = getCurrentMonthKey();

    const transactions: Transaction[] = [
      {
        id: '1',
        type: 'income',
        amount: 3000,
        category: 'Salary',
        description: 'Monthly salary',
        date: `${currentMonth}-01T12:00:00.000Z`,
        createdAt: `${currentMonth}-01T12:00:00.000Z`,
        updatedAt: `${currentMonth}-01T12:00:00.000Z`,
      },
      {
        id: '2',
        type: 'income',
        amount: 200,
        category: 'Freelancing',
        description: 'Quick consulting',
        date: `${today}T12:00:00.000Z`,
        createdAt: `${today}T12:00:00.000Z`,
        updatedAt: `${today}T12:00:00.000Z`,
      },
      {
        id: '3',
        type: 'expense',
        amount: 75,
        category: 'Food',
        description: 'Team lunch',
        date: `${today}T12:00:00.000Z`,
        createdAt: `${today}T12:00:00.000Z`,
        updatedAt: `${today}T12:00:00.000Z`,
      },
      {
        id: '4',
        type: 'expense',
        amount: 125,
        category: 'Bills',
        description: 'Internet bill',
        date: '2026-01-15T12:00:00.000Z',
        createdAt: '2026-01-15T12:00:00.000Z',
        updatedAt: '2026-01-15T12:00:00.000Z',
      },
    ];

    const summary = calculateFinanceSummary(transactions);
    assert.equal(summary.totalIncome, 3200);
    assert.equal(summary.totalExpenses, 200);
    assert.equal(summary.balance, 3000);
    assert.equal(summary.savings, 3000);
    assert.equal(summary.todayIncome, 200);
    assert.equal(summary.todayExpenses, 75);
    assert.equal(summary.monthIncome, 3200);
    assert.equal(summary.monthExpenses, 75);

    const categoryTotals = calculateCategoryTotals(transactions, 'expense');
    assert.equal(categoryTotals.length, 2);
    assert.equal(categoryTotals[0].category, 'Bills');
    assert.equal(categoryTotals[0].total, 125);
    assert.equal(categoryTotals[1].category, 'Food');
    assert.equal(categoryTotals[1].total, 75);

    const monthlySeries = calculateMonthlySeries(transactions);
    assert.equal(monthlySeries.length, 2);
    assert.equal(monthlySeries[0].monthKey, '2026-01');
    assert.equal(monthlySeries[0].expense, 125);
    assert.equal(monthlySeries[1].monthKey, currentMonth);
    assert.equal(monthlySeries[1].income, 3200);
    assert.equal(monthlySeries[1].expense, 75);
    assert.equal(monthlySeries[1].savings, 3125);
  });
});
