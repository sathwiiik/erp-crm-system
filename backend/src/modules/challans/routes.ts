import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { authenticate, authorize } from '../../middleware/auth';
import { challanController } from './controller';
import { createChallanSchema, updateChallanStatusSchema, challanQuerySchema } from './schemas';

const router = Router();

router.use(authenticate);

router.get('/', validate(challanQuerySchema), challanController.list);
router.post('/', authorize('admin', 'sales'), validate(createChallanSchema), challanController.create);
router.get('/:id', challanController.getById);
router.put('/:id/status', authorize('admin', 'sales'), validate(updateChallanStatusSchema), challanController.updateStatus);

export default router;
