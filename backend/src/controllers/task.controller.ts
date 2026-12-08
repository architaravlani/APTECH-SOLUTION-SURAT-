import { Request, Response, NextFunction } from 'express';
import { taskService } from '../services/task.service';
import { sendResponse } from '../utils/response';

interface AuthRequest extends Request {
    user?: { userId: string };
}

/**
 * Controller for Task management endpoints.
 */
export class TaskController {
    /**
     * Creates a new task within a project.
     * @route POST /api/tasks
     */
    public async createTask(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const result = await taskService.create(req.user!.userId, req.body);
            sendResponse(res, 201, true, result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Updates an existing task.
     * @route PATCH /api/tasks/:id
     */
    public async updateTask(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            // Cast params.id to string to avoid lint error if types are strict
            const result = await taskService.update(req.user!.userId, req.params.id as string, req.body);
            sendResponse(res, 200, true, result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Deletes a task.
     * @route DELETE /api/tasks/:id
     */
    public async deleteTask(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            await taskService.delete(req.user!.userId, req.params.id as string);
            sendResponse(res, 200, true, null);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Retrieves all tasks for the user (optional utility).
     * @route GET /api/tasks
     */
    public async getTasks(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const result = await taskService.getAll(req.user!.userId);
            sendResponse(res, 200, true, result);
        } catch (error) {
            next(error);
        }
    }
}

export const taskController = new TaskController();
