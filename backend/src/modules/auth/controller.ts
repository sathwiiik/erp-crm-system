import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth';
import { asyncHandler } from '../../middleware/asyncHandler';
import { authService } from './service';
import { LoginInput } from './schemas';

export class AuthController {
  login = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const input: LoginInput = req.body;
    const result = await authService.login(input.username, input.password);
    res.json({ success: true, data: result });
  });

  me = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const user = authService.getUserById(req.userId!);
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }
    const { passwordHash, ...safeUser } = user;
    res.json({ success: true, data: safeUser });
  });
}

export const authController = new AuthController();
