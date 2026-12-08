import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { AppError } from '../utils/errors';
import { config } from '../config/env';

/**
 * Prisma Error Handler
 * Converts Prisma errors into user-friendly responses
 */
const handlePrismaError = (err: any): { statusCode: number; code: string; message: string } => {
    const errorMap: Record<string, { statusCode: number; code: string; message: string }> = {
        P2000: {
            statusCode: 400,
            code: 'INVALID_DATA',
            message: 'The provided value is too long for the field',
        },
        P2001: {
            statusCode: 404,
            code: 'NOT_FOUND',
            message: 'Record not found',
        },
        P2002: {
            statusCode: 409,
            code: 'CONFLICT',
            message: 'A record with this value already exists',
        },
        P2003: {
            statusCode: 400,
            code: 'FOREIGN_KEY_CONSTRAINT',
            message: 'Foreign key constraint failed',
        },
        P2025: {
            statusCode: 404,
            code: 'NOT_FOUND',
            message: 'Record not found',
        },
    };

    const errorInfo = errorMap[err.code];
    if (errorInfo) {
        return errorInfo;
    }

    // Database connection errors
    if (err.message?.includes("Can't reach database server")) {
        return {
            statusCode: 503,
            code: 'SERVICE_UNAVAILABLE',
            message: 'Database service is currently unavailable',
        };
    }

    // Generic Prisma error
    return {
        statusCode: 500,
        code: 'DATABASE_ERROR',
        message: config.NODE_ENV === 'production' ? 'A database error occurred' : err.message,
    };
};

/**
 * Global Error Handler Middleware
 * Catches all errors and sends appropriate JSON responses
 */
export const errorHandler = (
    err: Error | AppError | any,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    // Log error details
    logger.error(`Error: ${err.message}`, {
        stack: err.stack,
        url: req.originalUrl,
        method: req.method,
        ip: req.ip,
    });

    // Default values
    let statusCode = 500;
    let errorCode = 'INTERNAL_SERVER_ERROR';
    let message = 'An unexpected error occurred';

    // Handle different error types
    if (err instanceof AppError) {
        // Custom application errors
        statusCode = err.statusCode;
        errorCode = err.code;
        message = err.message;
    } else if (err.clientVersion || err.code?.startsWith('P')) {
        // Prisma errors
        const prismaError = handlePrismaError(err);
        statusCode = prismaError.statusCode;
        errorCode = prismaError.code;
        message = prismaError.message;
    } else if (err.name === 'JsonWebTokenError') {
        // JWT errors
        statusCode = 401;
        errorCode = 'INVALID_TOKEN';
        message = 'Invalid authentication token';
    } else if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        errorCode = 'TOKEN_EXPIRED';
        message = 'Authentication token has expired';
    } else if (err.name === 'ValidationError') {
        // Validation errors
        statusCode = 400;
        errorCode = 'VALIDATION_ERROR';
        message = err.message || 'Invalid request data';
    }

    // Build response
    const errorResponse: any = {
        success: false,
        error: {
            code: errorCode,
            message: message,
        },
    };

    // Add details in development
    if (config.NODE_ENV === 'development') {
        errorResponse.error.details = {
            originalError: err.message,
            stack: err.stack,
        };
    }

    res.status(statusCode).json(errorResponse);
};

/**
 * 404 Not Found Handler
 * Handles requests to undefined routes
 */
export const notFoundHandler = (req: Request, res: Response): void => {
    res.status(404).json({
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: `Cannot ${req.method} ${req.originalUrl}`,
        },
    });
};
