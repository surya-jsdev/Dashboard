import { Router } from 'express';
import * as transactionController from '../controllers/transactionController';
import { validateRequest } from '../middleware/validateRequest';
import {
  createTransactionSchema,
  listTransactionsQuerySchema,
  transactionIdParamSchema,
  updateTransactionSchema,
} from '../validators/transactionValidator';

const router = Router();

router.get(
  '/',
  validateRequest({ query: listTransactionsQuerySchema }),
  transactionController.getTransactions
);

router.get(
  '/:id',
  validateRequest({ params: transactionIdParamSchema }),
  transactionController.getTransactionById
);

router.post(
  '/',
  validateRequest({ body: createTransactionSchema }),
  transactionController.createTransaction
);

router.put(
  '/:id',
  validateRequest({
    params: transactionIdParamSchema,
    body: updateTransactionSchema,
  }),
  transactionController.updateTransaction
);

router.delete(
  '/:id',
  validateRequest({ params: transactionIdParamSchema }),
  transactionController.deleteTransaction
);

export default router;
