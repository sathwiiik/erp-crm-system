import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { AppError } from '../shared/errors';
import { UserRole } from '../shared/types';

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userRole?: UserRole;
}

export function authenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    throw AppError.unauthorized();
  }

  const token = header.split(' ')[1];

  try {
    const payload = jwt.verify(token, config.JWT_SECRET) as {
      userId: string;
      role: UserRole;
    };
    req.userId = payload.userId;
    req.userRole = payload.role;
    next();
  } catch {
    throw AppError.unauthorized('Invalid or expired token');
  }
}

export function authorize(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      throw AppError.forbidden();
    }
    next();
  };
}
