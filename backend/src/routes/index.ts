import { Router } from 'express';
import mongoose from 'mongoose';
import transactionRoutes from './transactionRoutes';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    database:
      mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

router.use('/transactions', transactionRoutes);

export default router;
