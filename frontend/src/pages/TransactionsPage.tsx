import {
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { TransactionTable } from '../components/transactions/TransactionTable';
import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
} from '../constants/transactions';
import { useAppSelector } from '../hooks/redux';
import { useTransactionModals } from '../hooks/useTransactionModals';
import {
  selectAllTransactions,
  selectTransactionsInitialized,
  selectTransactionsLoading,
} from '../store/slices/transactionsSlice';
import { getTransactionDateKey } from '../utils/formatters';

const ITEMS_PER_PAGE = 10;

export function TransactionsPage() {
  const transactions = useAppSelector(selectAllTransactions);
  const loading = useAppSelector(selectTransactionsLoading);
  const initialized = useAppSelector(selectTransactionsInitialized);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>(
    'all'
  );
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);

  const { openCreateModal, openEditModal, openDeleteDialog, modals } =
    useTransactionModals();

  const categoryOptions = useMemo(() => {
    if (typeFilter === 'income') {
      return [...INCOME_SOURCES];
    }
    if (typeFilter === 'expense') {
      return [...EXPENSE_CATEGORIES];
    }
    return Array.from(new Set([...INCOME_SOURCES, ...EXPENSE_CATEGORIES]));
  }, [typeFilter]);

  useEffect(() => {
    if (
      categoryFilter !== 'all' &&
      !categoryOptions.includes(categoryFilter as (typeof categoryOptions)[number])
    ) {
      setCategoryFilter('all');
    }
  }, [categoryFilter, categoryOptions]);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) {
        return false;
      }
      if (dateFilter && getTransactionDateKey(tx.date) !== dateFilter) {
        return false;
      }
      if (query) {
        const matchesDesc = tx.description.toLowerCase().includes(query);
        const matchesCategory = tx.category.toLowerCase().includes(query);
        if (!matchesDesc && !matchesCategory) {
          return false;
        }
      }
      return true;
    });

    return filtered.sort((a, b) => {
      const cmp = a.date.localeCompare(b.date);
      if (cmp !== 0) {
        return sortOrder === 'asc' ? cmp : -cmp;
      }
      return sortOrder === 'asc'
        ? a.createdAt.localeCompare(b.createdAt)
        : b.createdAt.localeCompare(a.createdAt);
    });
  }, [transactions, search, typeFilter, categoryFilter, dateFilter, sortOrder]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE)
  );
  const currentPage = Math.min(page, totalPages);

  useEffect(() => {
    setPage(1);
  }, [search, typeFilter, categoryFilter, dateFilter, sortOrder]);

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredTransactions.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredTransactions, currentPage]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    Boolean(dateFilter) ||
    sortOrder !== 'desc';

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setDateFilter('');
    setSortOrder('desc');
    setPage(1);
  };

  if (loading && !initialized) {
    return <LoadingSpinner label="Loading transactions..." />;
  }

  const controlClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing {filteredTransactions.length} of {transactions.length}{' '}
            recorded transactions
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          New Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search description or category..."
              aria-label="Search transactions"
              className={`${controlClass} pl-9`}
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as 'all' | 'income' | 'expense')
            }
            aria-label="Filter by type"
            className={controlClass}
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className={controlClass}
          >
            <option value="all">All Categories / Sources</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by date"
            className={controlClass}
          />

          <div className="flex gap-2">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              aria-label="Sort by date"
              className={controlClass}
            >
              <option value="desc">Date: Newest First</option>
              <option value="asc">Date: Oldest First</option>
            </select>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                title="Reset filters"
                aria-label="Reset filters"
                className="shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {paginatedTransactions.length === 0 ? (
        <EmptyState
          title={
            transactions.length === 0
              ? 'No transactions recorded'
              : 'No matching transactions'
          }
          description={
            transactions.length === 0
              ? 'Add an income or expense entry to view it in your ledger.'
              : 'Try adjusting your search or filter criteria.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={openCreateModal}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Add Transaction
              </button>
            )
          }
        />
      ) : (
        <>
          <TransactionTable
            transactions={paginatedTransactions}
            onEdit={openEditModal}
            onDelete={openDeleteDialog}
          />

          {totalPages > 1 ? (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="text-slate-500 dark:text-slate-400">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}

      {modals}
    </div>
  );
}
