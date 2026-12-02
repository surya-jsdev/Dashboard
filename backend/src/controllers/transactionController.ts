import { Request, Response } from 'express';
import * as transactionService from '../services/transactionService';
import {
  CreateTransactionInput,
  TransactionQueryParams,
  UpdateTransactionInput,
} from '../types/transaction';
import { asyncHandler } from '../utils/asyncHandler';

export const getTransactions = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const query = req.validatedQuery as TransactionQueryParams;
    const result = await transactionService.listTransactions(query);

    res.status(200).json({
      success: true,
      data: result.transactions,
      pagination: result.pagination,
    });
  }
);

export const getTransactionById = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };
    const transaction = await transactionService.getTransactionById(id);

    res.status(200).json({
      success: true,
      data: transaction,
    });
  }
);

export const createTransaction = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const payload = req.body as CreateTransactionInput;
    const transaction = await transactionService.createTransaction(payload);

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: transaction,
    });
  }
);

export const updateTransaction = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };
    const payload = req.body as UpdateTransactionInput;
    const transaction = await transactionService.updateTransaction(id, payload);

    res.status(200).json({
      success: true,
      message: 'Transaction updated successfully',
      data: transaction,
    });
  }
);

export const deleteTransaction = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };
    await transactionService.deleteTransaction(id);

    res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully',
    });
  }
);
