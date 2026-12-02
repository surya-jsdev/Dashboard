import { z } from 'zod';
import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  MAX_DESCRIPTION_LENGTH,
  TRANSACTION_TYPES,
} from '../constants/transactions';

const isValidDateInput = (value: string): boolean => {
  if (!value.trim()) {
    return false;
  }
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
};

const baseTransactionSchema = z
  .object({
    type: z.enum(TRANSACTION_TYPES, {
      required_error: 'Transaction type is required',
      invalid_type_error: 'Type must be either income or expense',
    }),
    amount: z.coerce
      .number({
        required_error: 'Amount is required',
        invalid_type_error: 'Amount must be a valid number',
      })
      .finite('Amount must be a finite number')
      .gt(0, 'Amount must be greater than 0'),
    category: z
      .string({
        required_error: 'Category or source is required',
      })
      .trim()
      .min(1, 'Category or source is required'),
    description: z
      .string()
      .trim()
      .max(
        MAX_DESCRIPTION_LENGTH,
        `Description must not exceed ${MAX_DESCRIPTION_LENGTH} characters`
      )
      .optional()
      .default(''),
    date: z
      .string({
        required_error: 'Date is required',
      })
      .trim()
      .min(1, 'Date is required')
      .refine(isValidDateInput, 'Date must be a valid date'),
  })
  .superRefine((data, ctx) => {
    const allowed: readonly string[] =
      data.type === 'income' ? INCOME_SOURCES : EXPENSE_CATEGORIES;

    if (!allowed.includes(data.category)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['category'],
        message:
          data.type === 'income'
            ? `Income source must be one of: ${INCOME_SOURCES.join(', ')}`
            : `Expense category must be one of: ${EXPENSE_CATEGORIES.join(', ')}`,
      });
    }
  });

export const createTransactionSchema = baseTransactionSchema;
export const updateTransactionSchema = baseTransactionSchema;

export const transactionIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid transaction ID format'),
});

export const listTransactionsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  type: z.enum(TRANSACTION_TYPES).optional(),
  category: z.string().trim().max(50).optional(),
  startDate: z
    .string()
    .trim()
    .refine(isValidDateInput, 'Invalid startDate')
    .optional(),
  endDate: z
    .string()
    .trim()
    .refine(isValidDateInput, 'Invalid endDate')
    .optional(),
  sortBy: z.enum(['date', 'amount', 'createdAt']).optional().default('date'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(1000).optional(),
});
