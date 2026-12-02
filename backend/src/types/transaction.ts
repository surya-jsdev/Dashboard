import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  TRANSACTION_TYPES,
} from '../constants/transactions';

export type TransactionType = (typeof TRANSACTION_TYPES)[number];
export type IncomeSource = (typeof INCOME_SOURCES)[number];
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type TransactionCategory = IncomeSource | ExpenseCategory;

export interface TransactionDTO {
  id: string;
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  description: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionInput {
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  description?: string;
  date: string;
}

export interface UpdateTransactionInput {
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  description?: string;
  date: string;
}

export interface TransactionQueryParams {
  search?: string;
  type?: TransactionType;
  category?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: 'date' | 'amount' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedTransactionsResult {
  transactions: TransactionDTO[];
  pagination: PaginationMeta;
}
