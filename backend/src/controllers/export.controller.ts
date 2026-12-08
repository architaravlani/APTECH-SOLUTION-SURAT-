import { Request, Response, NextFunction } from 'express';
import { exportService } from '../services/export.service';
import { sendResponse } from '../utils/response';
import path from 'path';
import fs from 'fs';

interface AuthRequest extends Request {
    user?: { userId: string };
}

/**
 * Controller for Export management endpoints.
 */
export class ExportController {
    /**
     * Triggers a new export job.
     * @route POST /api/projects/:id/export
     */
    public async triggerExport(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            // Safely access body, it might be undefined if no body sent
            const projectIdFrombody = req.body?.projectId;
            // If projectId is in params, prioritizing params if available
            const pId = req.params.id || projectIdFrombody;

            // Check if we have a valid ID
            if (!pId) {
                return sendResponse(res, 400, false, null, { code: 'VALIDATION_ERROR', message: 'Project ID is required' });
            }

            const result = await exportService.triggerExport(req.user!.userId, pId);
            sendResponse(res, 202, true, result); // 202 Accepted for async job
        } catch (error) {
            next(error);
        }
    }

    /**
     * Retrieves all exports for the user.
     * @route GET /api/exports
     */
    public async getExports(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const result = await exportService.getAll(req.user!.userId);
            sendResponse(res, 200, true, result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Retrieves a specific export by ID.
     * @route GET /api/exports/:id
     */
    public async getExportById(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const result = await exportService.getById(req.user!.userId, req.params.id as string);
            if (!result) {
                return sendResponse(res, 404, false, null, { code: 'NOT_FOUND', message: 'Export not found' });
            }
            sendResponse(res, 200, true, result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Downloads the exported file.
     * @route GET /api/exports/:id/download
     */
    public async downloadExport(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const result = await exportService.getById(req.user!.userId, req.params.id as string);
            if (!result || result.status !== 'completed' || !result.file_path) {
                return sendResponse(res, 404, false, null, { code: 'NOT_FOUND', message: 'File not ready or found' });
            }

            const filename = path.basename(result.file_path);
            const filePath = path.join(__dirname, '../../exports', filename);

            if (fs.existsSync(filePath)) {
                res.download(filePath);
            } else {
                sendResponse(res, 404, false, null, { code: 'FILE_MISSING', message: 'File deleted from server' });
            }

        } catch (error) {
            next(error);
        }
    }
}

export const exportController = new ExportController();
