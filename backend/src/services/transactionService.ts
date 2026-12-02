import { FilterQuery, SortOrder } from 'mongoose';
import { TransactionDocument, TransactionModel } from '../models/Transaction';
import {
  CreateTransactionInput,
  PaginatedTransactionsResult,
  TransactionDTO,
  TransactionQueryParams,
  UpdateTransactionInput,
} from '../types/transaction';
import { AppError } from '../utils/AppError';

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeDateForStorage = (dateStr: string): Date => {
  // Preserve YYYY-MM-DD calendar date consistently in UTC noon to avoid timezone shifts
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return new Date(`${dateStr}T12:00:00.000Z`);
  }
  return new Date(dateStr);
};

const toDTO = (doc: TransactionDocument): TransactionDTO =>
  doc.toJSON() as unknown as TransactionDTO;

export const listTransactions = async (
  query: TransactionQueryParams
): Promise<PaginatedTransactionsResult> => {
  const filter: FilterQuery<TransactionDocument> = {};

  if (query.type) {
    filter.type = query.type;
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.search) {
    const safeRegex = new RegExp(escapeRegExp(query.search), 'i');
    filter.$or = [{ description: safeRegex }, { category: safeRegex }];
  }

  if (query.startDate || query.endDate) {
    filter.date = {};
    if (query.startDate) {
      filter.date.$gte = new Date(`${query.startDate.slice(0, 10)}T00:00:00.000Z`);
    }
    if (query.endDate) {
      filter.date.$lte = new Date(`${query.endDate.slice(0, 10)}T23:59:59.999Z`);
    }
  }

  const sortField = query.sortBy ?? 'date';
  const sortDir: SortOrder = query.sortOrder === 'asc' ? 1 : -1;
  const sort: Record<string, SortOrder> = {
    [sortField]: sortDir,
    createdAt: sortDir,
  };

  const total = await TransactionModel.countDocuments(filter);
  const hasPagination =
    query.page !== undefined || query.limit !== undefined;
  const page = query.page ?? 1;
  const limit = query.limit ?? (hasPagination ? 10 : Math.max(total, 1));
  const skip = hasPagination ? (page - 1) * limit : 0;

  let dbQuery = TransactionModel.find(filter).sort(sort);
  if (hasPagination) {
    dbQuery = dbQuery.skip(skip).limit(limit);
  }

  const docs = await dbQuery.exec();

  return {
    transactions: docs.map(toDTO),
    pagination: {
      total,
      page,
      limit,
      totalPages: total === 0 ? 1 : Math.ceil(total / limit),
    },
  };
};

export const getTransactionById = async (
  id: string
): Promise<TransactionDTO> => {
  const doc = await TransactionModel.findById(id);
  if (!doc) {
    throw new AppError('Transaction not found', 404);
  }
  return toDTO(doc);
};

export const createTransaction = async (
  input: CreateTransactionInput
): Promise<TransactionDTO> => {
  const doc = await TransactionModel.create({
    type: input.type,
    amount: input.amount,
    category: input.category,
    description: input.description ?? '',
    date: normalizeDateForStorage(input.date),
  });
  return toDTO(doc);
};

export const updateTransaction = async (
  id: string,
  input: UpdateTransactionInput
): Promise<TransactionDTO> => {
  const doc = await TransactionModel.findById(id);
  if (!doc) {
    throw new AppError('Transaction not found', 404);
  }

  doc.type = input.type;
  doc.amount = input.amount;
  doc.category = input.category;
  doc.description = input.description ?? '';
  doc.date = normalizeDateForStorage(input.date);

  await doc.save();
  return toDTO(doc);
};

export const deleteTransaction = async (id: string): Promise<void> => {
  const doc = await TransactionModel.findByIdAndDelete(id);
  if (!doc) {
    throw new AppError('Transaction not found', 404);
  }
};
