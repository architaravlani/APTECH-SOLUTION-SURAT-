import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { sendResponse } from '../utils/response';

/**
 * Controller for Authentication endpoints.
 * Handles user registration and login.
 */
export class AuthController {
    /**
     * Registers a new user.
     * @route POST /api/auth/register
     */
    public async register(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await authService.register(req.body);
            sendResponse(res, 201, true, result);
        } catch (error: any) {
            if (error.message === 'User already exists') {
                return sendResponse(res, 409, false, null, { code: 'DUPLICATE_USER', message: error.message });
            }
            next(error);
        }
    }

    /**
     * Authenticates a user.
     * @route POST /api/auth/login
     */
    public async login(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await authService.login(req.body);
            sendResponse(res, 200, true, result);
        } catch (error: any) {
            if (error.message === 'Invalid credentials') {
                return sendResponse(res, 401, false, null, { code: 'AUTH_FAILED', message: error.message });
            }
            next(error);
        }
    }
}

export const authController = new AuthController();
