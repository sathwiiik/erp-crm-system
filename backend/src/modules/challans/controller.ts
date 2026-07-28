import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth';
import { asyncHandler } from '../../middleware/asyncHandler';
import { challanRepository } from './repository';

export class ChallanController {
  list = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 15));

    const result = challanRepository.findAll(page, limit, {
      status: req.query.status as any,
      customerId: req.query.customerId as string,
    });

    res.json({ success: true, ...result });
  });

  getById = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const challan = challanRepository.findById(req.params.id);
    res.json({ success: true, data: challan });
  });

  create = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const challan = challanRepository.create(req.body, req.userId!);
    res.status(201).json({ success: true, data: challan });
  });

  updateStatus = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const challan = challanRepository.updateStatus(req.params.id, req.body.status, req.userId!);
    res.json({ success: true, data: challan });
  });
}

export const challanController = new ChallanController();
