import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { authenticate, authorize } from '../../middleware/auth';
import { customerController } from './controller';
import {
  createCustomerSchema, updateCustomerSchema,
  addNoteSchema, customerQuerySchema,
} from './schemas';

const router = Router();

router.use(authenticate);

router.get('/', validate(customerQuerySchema), customerController.list);
router.post('/', authorize('admin', 'sales'), validate(createCustomerSchema), customerController.create);
router.get('/:id', customerController.getById);
router.put('/:id', authorize('admin', 'sales'), validate(updateCustomerSchema), customerController.update);
router.post('/:id/notes', authorize('admin', 'sales'), validate(addNoteSchema), customerController.addNote);

export default router;
