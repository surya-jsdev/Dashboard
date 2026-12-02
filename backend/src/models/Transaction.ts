import mongoose, { Document, Schema } from 'mongoose';
import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  MAX_DESCRIPTION_LENGTH,
  TRANSACTION_TYPES,
} from '../constants/transactions';
import {
  TransactionCategory,
  TransactionDTO,
  TransactionType,
} from '../types/transaction';

export interface TransactionDocument extends Document {
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  description: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ALL_CATEGORIES = Array.from(
  new Set([...INCOME_SOURCES, ...EXPENSE_CATEGORIES])
);

const isCategoryValidForType = (
  type: TransactionType,
  category: string
): boolean => {
  if (type === 'income') {
    return (INCOME_SOURCES as readonly string[]).includes(category);
  }
  return (EXPENSE_CATEGORIES as readonly string[]).includes(category);
};

const transactionSchema = new Schema<TransactionDocument>(
  {
    type: {
      type: String,
      required: [true, 'Transaction type is required'],
      enum: {
        values: TRANSACTION_TYPES,
        message: 'Type must be either income or expense',
      },
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      validate: {
        validator: (value: number) => Number.isFinite(value) && value > 0,
        message: 'Amount must be greater than 0',
      },
    },
    category: {
      type: String,
      required: [true, 'Category or source is required'],
      enum: {
        values: ALL_CATEGORIES,
        message: 'Invalid category or source',
      },
      validate: {
        validator: function (this: TransactionDocument, value: string): boolean {
          return isCategoryValidForType(this.type, value);
        },
        message: 'Category/source does not match transaction type',
      },
      index: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [
        MAX_DESCRIPTION_LENGTH,
        `Description must not exceed ${MAX_DESCRIPTION_LENGTH} characters`,
      ],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret): TransactionDTO => ({
        id: String(ret._id),
        type: ret.type as TransactionType,
        amount: Number(ret.amount),
        category: ret.category as TransactionCategory,
        description: String(ret.description ?? ''),
        date: new Date(ret.date as Date).toISOString(),
        createdAt: new Date(ret.createdAt as Date).toISOString(),
        updatedAt: new Date(ret.updatedAt as Date).toISOString(),
      }),
    },
  }
);

transactionSchema.index({ date: -1, createdAt: -1 });

export const TransactionModel = mongoose.model<TransactionDocument>(
  'Transaction',
  transactionSchema
);
