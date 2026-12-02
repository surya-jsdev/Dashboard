import {
  ArrowRight,
  CalendarDays,
  Clock,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Chart,
  ExpenseSummaryChart,
  IncomeVsExpenseChart,
} from '../components/charts/Chart';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { SummaryCard } from '../components/dashboard/SummaryCard';
import { TransactionTable } from '../components/transactions/TransactionTable';
import { useAppSelector } from '../hooks/redux';
import { useTransactionModals } from '../hooks/useTransactionModals';
import {
  selectAllTransactions,
  selectExpenseCategoryTotals,
  selectFinanceSummary,
  selectMonthlySeries,
  selectTransactionsInitialized,
  selectTransactionsLoading,
} from '../store/slices/transactionsSlice';
import { formatCurrency } from '../utils/formatters';

export function DashboardPage() {
  const transactions = useAppSelector(selectAllTransactions);
  const summary = useAppSelector(selectFinanceSummary);
  const expenseCategories = useAppSelector(selectExpenseCategoryTotals);
  const monthlySeries = useAppSelector(selectMonthlySeries);
  const loading = useAppSelector(selectTransactionsLoading);
  const initialized = useAppSelector(selectTransactionsInitialized);

  const { openCreateModal, openEditModal, openDeleteDialog, modals } =
    useTransactionModals();

  if (loading && !initialized) {
    return <LoadingSpinner label="Loading financial overview..." />;
  }

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          title="Total Balance"
          value={formatCurrency(summary.balance)}
          subtitle={`Net savings: ${formatCurrency(summary.savings)}`}
          icon={<Wallet className="h-5 w-5" />}
          tone={summary.balance >= 0 ? 'accent' : 'expense'}
        />
        <SummaryCard
          title="Total Income"
          value={formatCurrency(summary.totalIncome)}
          subtitle={`Today: ${formatCurrency(summary.todayIncome)}`}
          icon={<TrendingUp className="h-5 w-5" />}
          tone="income"
        />
        <SummaryCard
          title="Total Expenses"
          value={formatCurrency(summary.totalExpenses)}
          subtitle="All recorded spending"
          icon={<TrendingDown className="h-5 w-5" />}
          tone="expense"
        />
        <SummaryCard
          title="Today's Expenses"
          value={formatCurrency(summary.todayExpenses)}
          subtitle="Spent today"
          icon={<Clock className="h-5 w-5" />}
          tone="expense"
        />
        <SummaryCard
          title="This Month's Income"
          value={formatCurrency(summary.monthIncome)}
          subtitle="Current calendar month"
          icon={<CalendarDays className="h-5 w-5" />}
          tone="income"
        />
        <SummaryCard
          title="This Month's Expenses"
          value={formatCurrency(summary.monthExpenses)}
          subtitle="Current calendar month"
          icon={<CalendarDays className="h-5 w-5" />}
          tone="expense"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Chart
          title="Expense Summary"
          subtitle="Breakdown of expenses by category"
        >
          <ExpenseSummaryChart data={expenseCategories} />
        </Chart>

        <Chart
          title="Income vs Expenses"
          subtitle="Monthly comparison across recorded periods"
        >
          <IncomeVsExpenseChart data={monthlySeries} />
        </Chart>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Transactions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your latest recorded income and expenses
            </p>
          </div>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recentTransactions.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            description="Start tracking your daily finances by adding your first income or expense."
            action={
              <button
                type="button"
                onClick={openCreateModal}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Add First Transaction
              </button>
            }
          />
        ) : (
          <TransactionTable
            transactions={recentTransactions}
            onEdit={openEditModal}
            onDelete={openDeleteDialog}
          />
        )}
      </section>

      {modals}
    </div>
  );
}
