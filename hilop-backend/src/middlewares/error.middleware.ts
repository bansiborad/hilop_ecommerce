import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { logger } from '../utils/logger';

export class ApiError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode = 500, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function errorConverter(err: unknown, fallbackStatus = 500): ApiError {
  if (err instanceof ApiError) return err;
  if (err instanceof ZodError) {
    return new ApiError(err.errors.map((e) => e.message).join('; '), 400);
  }
  if (err instanceof mongoose.Error.ValidationError) {
    return new ApiError(err.message, 400);
  }
  if (err instanceof mongoose.Error.CastError) {
    return new ApiError('Invalid identifier', 400);
  }
  const message = err instanceof Error ? err.message : 'Internal Server Error';
  return new ApiError(message, fallbackStatus);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const converted = errorConverter(err);
  if (converted.statusCode >= 500) {
    logger.error('Unhandled error', err);
  }
  res.status(converted.statusCode).json({
    success: false,
    message: converted.message,
    ...(process.env.NODE_ENV !== 'production' && err instanceof Error && { stack: err.stack })
  });
}
