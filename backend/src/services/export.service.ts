import { ExportModel } from '../models/export.model';
import { exportQueue } from '../config/queue';
import { ProjectModel } from '../models/project.model';

import { AppError } from '../utils/errors';

/**
 * Service class for handling Data Exports.
 * Manages export records and triggers background jobs.
 */
export class ExportService {
    /**
     * Triggers a new export job for a project.
     * @param userId - ID of the requesting user
     * @param projectId - ID of the project to export
     */
    public async triggerExport(userId: string, projectId: string) {
        // Verify project access
        const project = await ProjectModel.findById(projectId, userId);
        if (!project) throw new AppError(404, 'Project not found', 'NOT_FOUND');

        // Create export record with 'pending' status
        const exportRecord = await ExportModel.create({
            project_id: projectId,
            user_id: userId,
            status: 'pending',
        });

        // Add job to BullMQ queue for background processing
        await exportQueue.add('generate-export', {
            exportId: exportRecord.id,
            userId,
            projectId,
        });

        return exportRecord;
    }

    /**
     * Retrieves all export history for a user.
     * @param userId - ID of the user
     */
    public async getAll(userId: string) {
        return ExportModel.findAllByUserId(userId);
    }

    /**
     * Retrieves a specific export record by ID.
     * @param userId - ID of the user
     * @param exportId - ID of the export
     */
    public async getById(userId: string, exportId: string) {
        return ExportModel.findById(exportId, userId);
    }
}

export const exportService = new ExportService();
