import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { authenticate, authorize } from '../../middleware/auth';
import { productController } from './controller';
import {
  createProductSchema, updateProductSchema,
  stockMovementSchema, productQuerySchema,
} from './schemas';

const router = Router();

router.use(authenticate);

router.get('/', validate(productQuerySchema), productController.list);
router.get('/categories', productController.getCategories);
router.post('/', authorize('admin', 'warehouse'), validate(createProductSchema), productController.create);
router.get('/:id', productController.getById);
router.put('/:id', authorize('admin', 'warehouse'), validate(updateProductSchema), productController.update);
router.post('/:id/stock', authorize('admin', 'warehouse'), validate(stockMovementSchema), productController.updateStock);
router.get('/:id/movements', productController.getMovements);

export default router;
