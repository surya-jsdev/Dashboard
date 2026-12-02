import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { errors: err.details } : {}),
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const errors: Record<string, string[]> = {};
    Object.entries(err.errors).forEach(([field, fieldErr]) => {
      errors[field] = [fieldErr.message];
    });
    const firstMessage =
      Object.values(errors)[0]?.[0] || 'Database validation failed';

    res.status(400).json({
      success: false,
      message: firstMessage,
      errors,
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${String(err.value)}`,
    });
    return;
  }

  if (env.nodeEnv !== 'test') {
    console.error('Unhandled API error:', err);
  }

  res.status(500).json({
    success: false,
    message:
      env.nodeEnv === 'production'
        ? 'Internal server error'
        : err.message || 'Internal server error',
  });
};
