import { ProjectModel } from '../models/project.model';
import { logger } from '../utils/logger';
import { redis } from '../config/redis';

const CACHE_TTL_LIST = 300; // 5 minutes
const CACHE_TTL_DETAIL = 120; // 2 minutes

/**
 * Service class for managing Projects.
 * Handles CRUD operations and Redis caching strategies.
 */
export class ProjectService {
    /**
     * Creates a new project and invalidates the user's project list cache.
     * @param userId - ID of the project owner
     * @param data - Project data
     */
    public async create(userId: string, data: any) {
        const project = await ProjectModel.create({
            ...data,
            owner_id: userId,
        });
        // Invalidate user's project list cache to ensure fresh data on next fetch
        await redis.del(`projects:user:${userId}`);
        return project;
    }

    /**
     * Retrieves all projects for a user, utilizing Cache-Aside pattern.
     * @param userId - ID of the user
     */
    public async getAll(userId: string) {
        const cacheKey = `projects:user:${userId}`;
        const cached = await redis.get(cacheKey);

        if (cached) {
            logger.debug(`Cache hit for ${cacheKey}`);
            return JSON.parse(cached);
        }

        const projects = await ProjectModel.findAllByUserId(userId);
        await redis.setex(cacheKey, CACHE_TTL_LIST, JSON.stringify(projects));
        return projects;
    }

    /**
     * Retrieves a single project by ID, utilizing Cache-Aside pattern.
     * @param userId - ID of the user (for access control)
     * @param projectId - ID of the project
     */
    public async getById(userId: string, projectId: string) {
        const cacheKey = `project:${projectId}`;
        const cached = await redis.get(cacheKey);

        if (cached) {
            logger.debug(`Cache hit for ${cacheKey}`);
            return JSON.parse(cached);
        }

        const project = await ProjectModel.findById(projectId, userId);
        if (project) {
            await redis.setex(cacheKey, CACHE_TTL_DETAIL, JSON.stringify(project));
        }
        return project;
    }

    /**
     * Deletes a project and invalidates related caches.
     * @param userId - ID of the user
     * @param projectId - ID of the project to delete
     */
    public async delete(userId: string, projectId: string) {
        const deleted = await ProjectModel.delete(projectId, userId);
        if (deleted) {
            // Invalidate both the list and the specific project detail cache
            await redis.del(`projects:user:${userId}`);
            await redis.del(`project:${projectId}`);
        }
        return deleted;
    }
}

export const projectService = new ProjectService();
