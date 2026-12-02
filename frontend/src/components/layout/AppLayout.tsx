import { ReactNode, useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import {
  clearTransactionsError,
  createTransaction,
  fetchTransactions,
  selectTransactionsError,
  selectTransactionsInitialized,
  selectTransactionsMutating,
} from '../../store/slices/transactionsSlice';
import { addToast } from '../../store/slices/uiSlice';
import { TransactionFormPayload } from '../../types/transaction';
import { Modal } from '../common/Modal';
import { ToastContainer } from '../common/ToastContainer';
import { TransactionForm } from '../transactions/TransactionForm';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const dispatch = useAppDispatch();
  const darkMode = useAppSelector((state) => state.ui.darkMode);
  const initialized = useAppSelector(selectTransactionsInitialized);
  const mutating = useAppSelector(selectTransactionsMutating);
  const apiError = useAppSelector(selectTransactionsError);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      window.localStorage.setItem('ledgerflow-theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('ledgerflow-theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    if (!initialized) {
      void dispatch(fetchTransactions());
    }
  }, [dispatch, initialized]);

  const handleQuickCreate = async (payload: TransactionFormPayload) => {
    const result = await dispatch(createTransaction(payload));
    if (createTransaction.fulfilled.match(result)) {
      dispatch(
        addToast({
          message: `${payload.type === 'income' ? 'Income' : 'Expense'} added successfully`,
          variant: 'success',
        })
      );
      setQuickAddOpen(false);
    } else {
      dispatch(
        addToast({
          message: result.payload || 'Failed to add transaction',
          variant: 'error',
        })
      );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onQuickAdd={() => setQuickAddOpen(true)} />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {apiError ? (
            <div
              role="alert"
              className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-200"
            >
              <span>{apiError}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void dispatch(fetchTransactions())}
                  className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(clearTransactionsError())}
                  className="rounded-lg px-2 py-1 text-xs font-medium hover:bg-rose-100 dark:hover:bg-rose-900/40"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ) : null}

          {children}
        </main>
      </div>

      <Modal
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        title="Add Transaction"
      >
        <TransactionForm
          onSubmit={handleQuickCreate}
          onCancel={() => setQuickAddOpen(false)}
          submitting={mutating}
        />
      </Modal>

      <ToastContainer />
    </div>
  );
}
