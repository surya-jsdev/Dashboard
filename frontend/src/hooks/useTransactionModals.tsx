import { useCallback, useState } from 'react';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { Modal } from '../components/common/Modal';
import { TransactionForm } from '../components/transactions/TransactionForm';
import {
  createTransaction,
  deleteTransaction,
  selectTransactionsMutating,
  updateTransaction,
} from '../store/slices/transactionsSlice';
import { addToast } from '../store/slices/uiSlice';
import {
  Transaction,
  TransactionFormPayload,
  TransactionType,
} from '../types/transaction';
import { useAppDispatch, useAppSelector } from './redux';

interface UseTransactionModalsOptions {
  lockedType?: TransactionType;
  defaultType?: TransactionType;
}

export function useTransactionModals(options: UseTransactionModalsOptions = {}) {
  const dispatch = useAppDispatch();
  const mutating = useAppSelector(selectTransactionsMutating);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null);

  const openCreateModal = useCallback(() => {
    setEditingTx(null);
    setIsFormOpen(true);
  }, []);

  const openEditModal = useCallback((tx: Transaction) => {
    setEditingTx(tx);
    setIsFormOpen(true);
  }, []);

  const closeFormModal = useCallback(() => {
    setIsFormOpen(false);
    setEditingTx(null);
  }, []);

  const openDeleteDialog = useCallback((tx: Transaction) => {
    setDeletingTx(tx);
  }, []);

  const closeDeleteDialog = useCallback(() => {
    setDeletingTx(null);
  }, []);

  const handleSubmit = useCallback(
    async (payload: TransactionFormPayload) => {
      if (editingTx) {
        const result = await dispatch(
          updateTransaction({ id: editingTx.id, payload })
        );
        if (updateTransaction.fulfilled.match(result)) {
          dispatch(
            addToast({
              message: 'Transaction updated successfully',
              variant: 'success',
            })
          );
          closeFormModal();
        } else {
          dispatch(
            addToast({
              message: result.payload || 'Failed to update transaction',
              variant: 'error',
            })
          );
        }
        return;
      }

      const result = await dispatch(createTransaction(payload));
      if (createTransaction.fulfilled.match(result)) {
        dispatch(
          addToast({
            message: `${payload.type === 'income' ? 'Income' : 'Expense'} added successfully`,
            variant: 'success',
          })
        );
        closeFormModal();
      } else {
        dispatch(
          addToast({
            message: result.payload || 'Failed to add transaction',
            variant: 'error',
          })
        );
      }
    },
    [dispatch, editingTx, closeFormModal]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deletingTx) {
      return;
    }

    const result = await dispatch(deleteTransaction(deletingTx.id));
    if (deleteTransaction.fulfilled.match(result)) {
      dispatch(
        addToast({
          message: 'Transaction deleted successfully',
          variant: 'success',
        })
      );
      closeDeleteDialog();
    } else {
      dispatch(
        addToast({
          message: result.payload || 'Failed to delete transaction',
          variant: 'error',
        })
      );
    }
  }, [dispatch, deletingTx, closeDeleteDialog]);

  const modals = (
    <>
      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={
          editingTx
            ? `Edit ${editingTx.type === 'income' ? 'Income' : 'Expense'}`
            : options.lockedType === 'income'
              ? 'Add Income'
              : options.lockedType === 'expense'
                ? 'Add Expense'
                : 'Add Transaction'
        }
      >
        <TransactionForm
          initialData={editingTx}
          lockedType={options.lockedType}
          defaultType={options.defaultType}
          submitting={mutating}
          onSubmit={handleSubmit}
          onCancel={closeFormModal}
        />
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deletingTx)}
        onClose={closeDeleteDialog}
        onConfirm={() => void handleConfirmDelete()}
        title="Delete Transaction"
        message={
          deletingTx
            ? `Are you sure you want to delete this ${deletingTx.type} (${deletingTx.category})? This action cannot be undone.`
            : ''
        }
        loading={mutating}
      />
    </>
  );

  return {
    openCreateModal,
    openEditModal,
    openDeleteDialog,
    modals,
  };
}
