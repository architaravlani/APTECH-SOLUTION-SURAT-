import { TaskModel } from '../models/task.model';
import { ProjectModel } from '../models/project.model';
import { redis } from '../config/redis';

/**
 * Service class for managing Tasks.
 * Handles task lifecycle and ensures cache consistency.
 */
export class TaskService {
    /**
     * Creates a new task and invalidates the parent project's cache.
     * @param userId - ID of the user performing the action
     * @param data - Task data
     */
    public async create(userId: string, data: any) {
        // Verify project ownership/access (basic check)
        const project = await ProjectModel.findById(data.project_id, userId);
        if (!project) throw new Error('Project not found or access denied');

        const task = await TaskModel.create(data);

        // Invalidate project detail cache so the new task appears immediately
        await redis.del(`project:${data.project_id}`);

        return task;
    }

    /**
     * Updates a task and invalidates the parent project's cache.
     * @param userId - ID of the user
     * @param taskId - ID of the task
     * @param data - Update data
     */
    public async update(userId: string, taskId: string, data: any) {
        const task = await TaskModel.findById(taskId);
        if (!task) throw new Error('Task not found');

        // Verify ownership via project
        const project = await ProjectModel.findById(task.project_id, userId);
        if (!project) throw new Error('Access denied');

        const updatedTask = await TaskModel.update(taskId, data);

        // Invalidate project detail cache
        await redis.del(`project:${task.project_id}`);

        return updatedTask;
    }

    /**
     * Deletes a task and invalidates the parent project's cache.
     * @param userId - ID of the user
     * @param taskId - ID of the task
     */
    public async delete(userId: string, taskId: string) {
        const task = await TaskModel.findById(taskId);
        if (!task) throw new Error('Task not found');

        const project = await ProjectModel.findById(task.project_id, userId);
        if (!project) throw new Error('Access denied');

        await TaskModel.delete(taskId);

        // Invalidate project detail cache
        await redis.del(`project:${task.project_id}`);

        return true;
    }

    /**
     * Retrieves all tasks for a user (across all projects).
     * @param userId - ID of the user
     */
    public async getAll(userId: string) {
        return TaskModel.findAllByUserId(userId);
    }
}

export const taskService = new TaskService();
