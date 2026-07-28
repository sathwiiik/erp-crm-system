import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth';
import { asyncHandler } from '../../middleware/asyncHandler';
import { productRepository } from './repository';

export class ProductController {
  list = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 15));

    const result = productRepository.findAll(page, limit, {
      search: req.query.search as string,
      category: req.query.category as string,
    });

    res.json({ success: true, ...result });
  });

  getCategories = asyncHandler(async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
    const categories = productRepository.getCategories();
    res.json({ success: true, data: categories });
  });

  getById = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const product = productRepository.findById(req.params.id);
    res.json({ success: true, data: product });
  });

  create = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const product = productRepository.create(req.body, req.userId!);
    res.status(201).json({ success: true, data: product });
  });

  update = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const product = productRepository.update(req.params.id, req.body);
    res.json({ success: true, data: product });
  });

  updateStock = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const product = productRepository.updateStock(req.params.id, req.body, req.userId!);
    res.json({ success: true, data: product });
  });

  getMovements = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const result = productRepository.getMovements(req.params.id, page, limit);
    res.json({ success: true, ...result });
  });
}

export const productController = new ProductController();
