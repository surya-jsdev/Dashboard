import { FormEvent, useEffect, useState } from 'react';
import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  MAX_DESCRIPTION_LENGTH,
} from '../../constants/transactions';
import {
  Transaction,
  TransactionCategory,
  TransactionFormPayload,
  TransactionType,
} from '../../types/transaction';
import { getTodayDateKey, getTransactionDateKey } from '../../utils/formatters';

interface TransactionFormProps {
  initialData?: Transaction | null;
  defaultType?: TransactionType;
  lockedType?: TransactionType;
  submitting?: boolean;
  onSubmit: (payload: TransactionFormPayload) => Promise<void> | void;
  onCancel: () => void;
}

interface FormErrors {
  type?: string;
  amount?: string;
  category?: string;
  date?: string;
  description?: string;
}

export function TransactionForm({
  initialData,
  defaultType = 'expense',
  lockedType,
  submitting = false,
  onSubmit,
  onCancel,
}: TransactionFormProps) {
  const resolvedInitialType = lockedType ?? initialData?.type ?? defaultType;
  const initialCategories =
    resolvedInitialType === 'income' ? INCOME_SOURCES : EXPENSE_CATEGORIES;

  const [type, setType] = useState<TransactionType>(resolvedInitialType);
  const [amount, setAmount] = useState<string>(
    initialData ? String(initialData.amount) : ''
  );
  const [category, setCategory] = useState<string>(
    initialData?.category ?? initialCategories[0]
  );
  const [date, setDate] = useState<string>(
    initialData ? getTransactionDateKey(initialData.date) : getTodayDateKey()
  );
  const [description, setDescription] = useState<string>(
    initialData?.description ?? ''
  );
  const [errors, setErrors] = useState<FormErrors>({});

  const categoryOptions: readonly string[] =
    type === 'income' ? INCOME_SOURCES : EXPENSE_CATEGORIES;

  useEffect(() => {
    if (!categoryOptions.includes(category)) {
      setCategory(categoryOptions[0]);
    }
  }, [type, category, categoryOptions]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!type) {
      nextErrors.type = 'Transaction type is required';
    }

    const numericAmount = Number(amount);
    if (!amount.trim() || Number.isNaN(numericAmount) || !Number.isFinite(numericAmount)) {
      nextErrors.amount = 'Please enter a valid amount';
    } else if (numericAmount <= 0) {
      nextErrors.amount = 'Amount must be greater than 0';
    }

    if (!category.trim()) {
      nextErrors.category =
        type === 'income'
          ? 'Income source is required'
          : 'Expense category is required';
    } else if (!categoryOptions.includes(category)) {
      nextErrors.category = 'Please select a valid option';
    }

    if (!date.trim()) {
      nextErrors.date = 'Date is required';
    }

    if (description.trim().length > MAX_DESCRIPTION_LENGTH) {
      nextErrors.description = `Description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters`;
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    await onSubmit({
      type,
      amount: Number(Number(amount).toFixed(2)),
      category: category as TransactionCategory,
      date,
      description: description.trim(),
    });
  };

  const inputBaseClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500';

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
      {!lockedType ? (
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Type <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                type === 'expense'
                  ? 'border-rose-500 bg-rose-50 text-rose-700 dark:border-rose-500/70 dark:bg-rose-950/60 dark:text-rose-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                type === 'income'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Income
            </button>
          </div>
          {errors.type ? (
            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errors.type}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="tx-amount"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
          >
            Amount (USD) <span className="text-rose-500">*</span>
          </label>
          <input
            id="tx-amount"
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              if (errors.amount) {
                setErrors((prev) => ({ ...prev, amount: undefined }));
              }
            }}
            className={inputBaseClass}
          />
          {errors.amount ? (
            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errors.amount}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="tx-date"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
          >
            Date <span className="text-rose-500">*</span>
          </label>
          <input
            id="tx-date"
            name="date"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (errors.date) {
                setErrors((prev) => ({ ...prev, date: undefined }));
              }
            }}
            className={inputBaseClass}
          />
          {errors.date ? (
            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errors.date}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label
          htmlFor="tx-category"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
        >
          {type === 'income' ? 'Source' : 'Category'}{' '}
          <span className="text-rose-500">*</span>
        </label>
        <select
          id="tx-category"
          name="category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            if (errors.category) {
              setErrors((prev) => ({ ...prev, category: undefined }));
            }
          }}
          className={inputBaseClass}
        >
          {categoryOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.category ? (
          <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
            {errors.category}
          </p>
        ) : null}
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="tx-description"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
          >
            Description
          </label>
          <span
            className={`text-xs ${
              description.length > MAX_DESCRIPTION_LENGTH
                ? 'font-semibold text-rose-600 dark:text-rose-400'
                : 'text-slate-400'
            }`}
          >
            {description.length}/{MAX_DESCRIPTION_LENGTH}
          </span>
        </div>
        <textarea
          id="tx-description"
          name="description"
          rows={3}
          placeholder="Add a short note (optional)"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) {
              setErrors((prev) => ({ ...prev, description: undefined }));
            }
          }}
          className={inputBaseClass}
        />
        {errors.description ? (
          <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
            {errors.description}
          </p>
        ) : null}
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting
            ? 'Saving...'
            : initialData
              ? 'Update Transaction'
              : 'Save Transaction'}
        </button>
      </div>
    </form>
  );
}
