import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { sendResponse } from '../utils/response';

export const validate = (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    try {
        schema.parse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        next();
    } catch (error) {
        if (error instanceof ZodError) {
            return sendResponse(res, 400, false, null, {
                code: 'VALIDATION_ERROR',
                message: 'Invalid input data',
                details: (error as any).errors,
            });
        }
        next(error);
    }
};
