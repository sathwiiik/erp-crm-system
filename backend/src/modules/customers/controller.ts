import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth';
import { asyncHandler } from '../../middleware/asyncHandler';
import { customerRepository } from './repository';
import { getDatabase } from '../../database/connection';
import { AppError } from '../../shared/errors';

export class CustomerController {
  list = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 15));

    const result = customerRepository.findAll(page, limit, {
      search: req.query.search as string,
      status: req.query.status as any,
      type: req.query.type as any,
    });

    res.json({ success: true, ...result });
  });

  getById = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const customer = customerRepository.findById(req.params.id);
    if (!customer) throw AppError.notFound('Customer', req.params.id);
    res.json({ success: true, data: customer });
  });

  create = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const customer = customerRepository.create(req.body, req.userId!);
    res.status(201).json({ success: true, data: customer });
  });

  update = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const customer = customerRepository.update(req.params.id, req.body);
    res.json({ success: true, data: customer });
  });

  addNote = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const db = getDatabase();
    const user = db.prepare('SELECT username FROM users WHERE id = ?').get(req.userId!) as any;

    const customer = customerRepository.addNote(
      req.params.id,
      req.body.note,
      req.userId!,
      user?.username || 'unknown'
    );
    res.json({ success: true, data: customer });
  });
}

export const customerController = new CustomerController();
