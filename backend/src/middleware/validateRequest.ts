import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { AppError } from '../utils/AppError';

interface ValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

export const validateRequest =
  (schemas: ValidationSchemas) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        next(
          new AppError(
            result.error.errors[0]?.message || 'Invalid route parameters',
            400,
            result.error.flatten().fieldErrors
          )
        );
        return;
      }
      req.params = result.data as Request['params'];
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        next(
          new AppError(
            result.error.errors[0]?.message || 'Invalid query parameters',
            400,
            result.error.flatten().fieldErrors
          )
        );
        return;
      }
      req.validatedQuery = result.data;
    }

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        next(
          new AppError(
            result.error.errors[0]?.message || 'Validation failed',
            400,
            result.error.flatten().fieldErrors
          )
        );
        return;
      }
      req.body = result.data;
    }

    next();
  };
