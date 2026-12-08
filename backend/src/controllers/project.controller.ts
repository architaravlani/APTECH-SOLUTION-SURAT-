import { Request, Response, NextFunction } from 'express';
import { projectService } from '../services/project.service';
import { sendResponse } from '../utils/response';

interface AuthRequest extends Request {
    user?: { userId: string };
}

/**
 * Controller for Project management endpoints.
 */
export class ProjectController {
    /**
     * Creates a new project for the authenticated user.
     * @route POST /api/projects
     */
    public async createProject(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const result = await projectService.create(req.user!.userId, req.body);
            sendResponse(res, 201, true, result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Retrieves all projects for the authenticated user.
     * Uses Redis caching (5 mins).
     * @route GET /api/projects
     */
    public async getProjects(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const result = await projectService.getAll(req.user!.userId);
            sendResponse(res, 200, true, result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Retrieves a specific project by ID with its tasks.
     * Uses Redis caching (2 mins).
     * @route GET /api/projects/:id
     */
    public async getProjectById(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const result = await projectService.getById(req.user!.userId, req.params.id as string);
            if (!result) {
                return sendResponse(res, 404, false, null, { code: 'NOT_FOUND', message: 'Project not found' });
            }
            sendResponse(res, 200, true, result);
        } catch (error) {
            next(error);
        }
    }
}

export const projectController = new ProjectController();
