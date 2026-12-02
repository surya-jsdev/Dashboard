import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  TRANSACTION_TYPES,
} from '../constants/transactions';

export type TransactionType = (typeof TRANSACTION_TYPES)[number];
export type IncomeSource = (typeof INCOME_SOURCES)[number];
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type TransactionCategory = IncomeSource | ExpenseCategory;

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  description: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionFormPayload {
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  description: string;
  date: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: PaginationMeta;
  errors?: Record<string, string[]>;
}
