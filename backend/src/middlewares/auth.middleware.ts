import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { sendResponse } from '../utils/response';

interface AuthRequest extends Request {
    user?: { userId: string };
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        return sendResponse(res, 401, false, null, { code: 'UNAUTHORIZED', message: 'Token missing' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, config.JWT_SECRET!) as { userId: string };
        req.user = decoded;
        next();
    } catch (error) {
        return sendResponse(res, 401, false, null, { code: 'UNAUTHORIZED', message: 'Invalid token' });
    }
};
