import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User, type UserRole } from '../models/user.model';
import { ApiError } from './error.middleware';

export interface AuthPayload {
  sub: string;
  role: UserRole;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
      userRole?: UserRole;
    }
  }
}

export async function optionalAuthenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
  if (!token) {
    next();
    return;
  }
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthPayload;
    const user = await User.findById(decoded.sub).select('blocked role');
    if (user && !user.blocked) {
      req.userId = decoded.sub;
      req.userRole = user.role;
    }
  } catch {
    /* invalid token — treat as guest */
  }
  next();
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
  if (!token) {
    next(new ApiError('Unauthorized', 401));
    return;
  }
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthPayload;
    const user = await User.findById(decoded.sub).select('blocked role');
    if (!user || user.blocked) {
      next(new ApiError('Unauthorized', 401));
      return;
    }
    req.userId = decoded.sub;
    req.userRole = user.role;
    next();
  } catch {
    next(new ApiError('Unauthorized', 401));
  }
}

export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      next(new ApiError('Forbidden', 403));
      return;
    }
    next();
  };
}
