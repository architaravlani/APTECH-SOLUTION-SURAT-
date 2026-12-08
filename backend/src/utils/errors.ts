/**
 * Custom Application Error Class
 * Use this to throw meaningful errors throughout the application
 * 
 */
export class AppError extends Error {
    public readonly statusCode: number;
    public readonly code: string;
    public readonly isOperational: boolean;

    constructor(
        statusCode: number,
        message: string,
        code: string = 'APP_ERROR',
        isOperational: boolean = true
    ) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.isOperational = isOperational;

        // Maintains proper stack trace for where our error was thrown
        Error.captureStackTrace(this, this.constructor);

        // Set the prototype explicitly (TypeScript specific)
        Object.setPrototypeOf(this, AppError.prototype);
    }
}

/**
 * Common pre-defined errors
 */
export class BadRequestError extends AppError {
    constructor(message: string = 'Bad Request', code: string = 'BAD_REQUEST') {
        super(400, message, code);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message: string = 'Unauthorized', code: string = 'UNAUTHORIZED') {
        super(401, message, code);
    }
}

export class ForbiddenError extends AppError {
    constructor(message: string = 'Forbidden', code: string = 'FORBIDDEN') {
        super(403, message, code);
    }
}

export class NotFoundError extends AppError {
    constructor(message: string = 'Resource not found', code: string = 'NOT_FOUND') {
        super(404, message, code);
    }
}

export class ConflictError extends AppError {
    constructor(message: string = 'Resource already exists', code: string = 'CONFLICT') {
        super(409, message, code);
    }
}

export class InternalServerError extends AppError {
    constructor(message: string = 'Internal Server Error', code: string = 'INTERNAL_SERVER_ERROR') {
        super(500, message, code);
    }
}

export class ServiceUnavailableError extends AppError {
    constructor(message: string = 'Service Unavailable', code: string = 'SERVICE_UNAVAILABLE') {
        super(503, message, code);
    }
}
