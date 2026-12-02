import { PiggyBank, TrendingDown, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Chart,
  ExpenseSummaryChart,
  IncomeVsExpenseChart,
} from '../components/charts/Chart';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { SummaryCard } from '../components/dashboard/SummaryCard';
import { useAppSelector } from '../hooks/redux';
import {
  selectAllTransactions,
  selectMonthlySeries,
  selectTransactionsInitialized,
  selectTransactionsLoading,
} from '../store/slices/transactionsSlice';
import {
  calculateCategoryTotals,
  getAvailableMonthKeys,
} from '../utils/calculations';
import {
  formatCurrency,
  formatMonthLabel,
  getCurrentMonthKey,
  getTransactionDateKey,
} from '../utils/formatters';

export function ReportsPage() {
  const transactions = useAppSelector(selectAllTransactions);
  const monthlySeries = useAppSelector(selectMonthlySeries);
  const loading = useAppSelector(selectTransactionsLoading);
  const initialized = useAppSelector(selectTransactionsInitialized);

  const availableMonths = useMemo(
    () => getAvailableMonthKeys(transactions),
    [transactions]
  );

  const [selectedMonth, setSelectedMonth] = useState<string>(
    getCurrentMonthKey()
  );

  const monthlyStats = useMemo(() => {
    let income = 0;
    let expenses = 0;

    for (const tx of transactions) {
      if (getTransactionDateKey(tx.date).slice(0, 7) !== selectedMonth) {
        continue;
      }
      if (tx.type === 'income') {
        income += tx.amount;
      } else {
        expenses += tx.amount;
      }
    }

    return {
      income,
      expenses,
      savings: income - expenses,
    };
  }, [transactions, selectedMonth]);

  const monthlyExpenseCategories = useMemo(
    () => calculateCategoryTotals(transactions, 'expense', selectedMonth),
    [transactions, selectedMonth]
  );

  if (loading && !initialized) {
    return <LoadingSpinner label="Generating financial reports..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Monthly Performance
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Analyze income, expenses, savings, and spending categories
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="report-month"
            className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Month
          </label>
          <select
            id="report-month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {availableMonths.map((monthKey) => (
              <option key={monthKey} value={monthKey}>
                {formatMonthLabel(monthKey)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Monthly Income"
          value={formatCurrency(monthlyStats.income)}
          subtitle={formatMonthLabel(selectedMonth)}
          icon={<TrendingUp className="h-5 w-5" />}
          tone="income"
        />
        <SummaryCard
          title="Monthly Expenses"
          value={formatCurrency(monthlyStats.expenses)}
          subtitle={formatMonthLabel(selectedMonth)}
          icon={<TrendingDown className="h-5 w-5" />}
          tone="expense"
        />
        <SummaryCard
          title="Monthly Savings"
          value={formatCurrency(monthlyStats.savings)}
          subtitle="Monthly Income - Monthly Expenses"
          icon={<PiggyBank className="h-5 w-5" />}
          tone={monthlyStats.savings >= 0 ? 'accent' : 'expense'}
        />
      </div>

      {transactions.length === 0 ? (
        <EmptyState
          title="No report data yet"
          description="Record income and expense transactions to unlock monthly reports and charts."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Chart
            title="Category-wise Expenses"
            subtitle={`Expense breakdown for ${formatMonthLabel(selectedMonth)}`}
          >
            <ExpenseSummaryChart
              data={monthlyExpenseCategories}
              emptyMessage={`No expenses recorded for ${formatMonthLabel(selectedMonth)}.`}
            />
          </Chart>

          <Chart
            title="Income vs Expenses"
            subtitle="All recorded months"
          >
            <IncomeVsExpenseChart data={monthlySeries} />
          </Chart>
        </div>
      )}
    </div>
  );
}
