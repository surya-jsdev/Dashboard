import { CalendarDays, Clock, Plus, TrendingDown, TrendingUp } from 'lucide-react';
import { useMemo } from 'react';
import { useAppSelector } from '../../hooks/redux';
import { useTransactionModals } from '../../hooks/useTransactionModals';
import {
  selectAllTransactions,
  selectFinanceSummary,
  selectTransactionsInitialized,
  selectTransactionsLoading,
} from '../../store/slices/transactionsSlice';
import { TransactionType } from '../../types/transaction';
import { calculateCategoryTotals } from '../../utils/calculations';
import { formatCurrency } from '../../utils/formatters';
import { EmptyState } from '../common/EmptyState';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { SummaryCard } from '../dashboard/SummaryCard';
import { TransactionTable } from './TransactionTable';

interface TypedTransactionsViewProps {
  type: TransactionType;
  heading: string;
  subheading: string;
  addButtonLabel: string;
  emptyTitle: string;
  emptyDescription: string;
}

export function TypedTransactionsView({
  type,
  heading,
  subheading,
  addButtonLabel,
  emptyTitle,
  emptyDescription,
}: TypedTransactionsViewProps) {
  const allTransactions = useAppSelector(selectAllTransactions);
  const summary = useAppSelector(selectFinanceSummary);
  const loading = useAppSelector(selectTransactionsLoading);
  const initialized = useAppSelector(selectTransactionsInitialized);

  const { openCreateModal, openEditModal, openDeleteDialog, modals } =
    useTransactionModals({ lockedType: type, defaultType: type });

  const filtered = useMemo(
    () => allTransactions.filter((tx) => tx.type === type),
    [allTransactions, type]
  );

  const breakdown = useMemo(
    () => calculateCategoryTotals(allTransactions, type),
    [allTransactions, type]
  );

  if (loading && !initialized) {
    return <LoadingSpinner label={`Loading ${type} history...`} />;
  }

  const isIncome = type === 'income';
  const totalValue = isIncome ? summary.totalIncome : summary.totalExpenses;
  const monthValue = isIncome ? summary.monthIncome : summary.monthExpenses;
  const todayValue = isIncome ? summary.todayIncome : summary.todayExpenses;
  const tone = isIncome ? 'income' : 'expense';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {heading}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {subheading}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          {addButtonLabel}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title={isIncome ? 'Total Income' : 'Total Expenses'}
          value={formatCurrency(totalValue)}
          subtitle={`${filtered.length} entries recorded`}
          icon={
            isIncome ? (
              <TrendingUp className="h-5 w-5" />
            ) : (
              <TrendingDown className="h-5 w-5" />
            )
          }
          tone={tone}
        />
        <SummaryCard
          title={isIncome ? "This Month's Income" : "This Month's Expenses"}
          value={formatCurrency(monthValue)}
          subtitle="Current calendar month"
          icon={<CalendarDays className="h-5 w-5" />}
          tone={tone}
        />
        <SummaryCard
          title={isIncome ? "Today's Income" : "Today's Expenses"}
          value={formatCurrency(todayValue)}
          subtitle="Recorded today"
          icon={<Clock className="h-5 w-5" />}
          tone={tone}
        />
      </div>

      {breakdown.length > 0 ? (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {isIncome ? 'By Source' : 'By Category'}
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {breakdown.map((item) => (
              <div
                key={item.category}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>{item.category}</span>
                  <span>{item.percentage.toFixed(0)}%</span>
                </div>
                <p className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatCurrency(item.total)}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              {addButtonLabel}
            </button>
          }
        />
      ) : (
        <TransactionTable
          transactions={filtered}
          onEdit={openEditModal}
          onDelete={openDeleteDialog}
        />
      )}

      {modals}
    </div>
  );
}
