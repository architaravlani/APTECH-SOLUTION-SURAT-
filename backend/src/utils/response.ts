import { Response } from 'express';

/**
 * Standard success response formatter
 */
export const sendSuccess = (res: Response, data: any, statusCode: number = 200) => {
    res.status(statusCode).json({
        success: true,
        data,
    });
};

/**
 * Standard error response formatter
 */
export const sendError = (res: Response, message: string, code: string = 'ERROR', statusCode: number = 400) => {
    res.status(statusCode).json({
        success: false,
        error: {
            code,
            message,
        },
    });
};

/**
 * Legacy response formatter (for backward compatibility)
 */
export const sendResponse = (res: Response, statusCode: number, success: boolean, data?: any, error?: any) => {
    res.status(statusCode).json({
        success,
        data,
        error,
    });
};
