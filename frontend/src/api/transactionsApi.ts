import {
  ApiResponse,
  Transaction,
  TransactionFormPayload,
} from '../types/transaction';
import { apiRequest } from './client';

export const transactionsApi = {
  getAll: async (): Promise<Transaction[]> => {
    const res = await apiRequest<ApiResponse<Transaction[]>>(
      '/transactions?sortBy=date&sortOrder=desc'
    );
    return res.data;
  },

  getById: async (id: string): Promise<Transaction> => {
    const res = await apiRequest<ApiResponse<Transaction>>(
      `/transactions/${id}`
    );
    return res.data;
  },

  create: async (payload: TransactionFormPayload): Promise<Transaction> => {
    const res = await apiRequest<ApiResponse<Transaction>>('/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  update: async (
    id: string,
    payload: TransactionFormPayload
  ): Promise<Transaction> => {
    const res = await apiRequest<ApiResponse<Transaction>>(
      `/transactions/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );
    return res.data;
  },

  remove: async (id: string): Promise<void> => {
    await apiRequest<ApiResponse<null>>(`/transactions/${id}`, {
      method: 'DELETE',
    });
  },
};
