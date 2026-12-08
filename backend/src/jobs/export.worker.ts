import { Worker } from 'bullmq';
import { redisConfig } from '../config/redis';
import { ExportModel } from '../models/export.model';
import { ProjectModel } from '../models/project.model';
import { logger } from '../utils/logger';
import fs from 'fs';
import path from 'path';

const EXPORTS_DIR = path.join(__dirname, '../../exports');

if (!fs.existsSync(EXPORTS_DIR)) {
    fs.mkdirSync(EXPORTS_DIR, { recursive: true });
}

export const exportWorker = new Worker(
    'export-queue',
    async (job) => {
        const { exportId, userId, projectId } = job.data;
        logger.info(`Processing export job ${job.id} for export ${exportId}`);

        try {
            // 1. Update status to processing
            await ExportModel.updateStatus(exportId, 'processing');

            // 2. Fetch Data
            const project = await ProjectModel.findById(projectId, userId);
            if (!project) throw new Error('Project data not found');

            // 3. Generate JSON
            const exportData = {
                project: {
                    id: project.id,
                    name: project.name,
                    description: project.description,
                    created_at: project.created_at,
                },
                tasks: project.tasks,
                summary: {
                    total_tasks: project.tasks.length,
                    by_status: project.tasks.reduce((acc: any, task: any) => {
                        acc[task.status] = (acc[task.status] || 0) + 1;
                        return acc;
                    }, {}),
                    by_priority: project.tasks.reduce((acc: any, task: any) => {
                        acc[task.priority] = (acc[task.priority] || 0) + 1;
                        return acc;
                    }, {}),
                },
                generated_at: new Date(),
            };

            const fileName = `export-${exportId}.json`;
            const filePath = path.join(EXPORTS_DIR, fileName);

            fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2));

            // 4. Update status to completed
            // In a real app, file_path would be a URL (S3), here it's a relative path or filename
            await ExportModel.updateStatus(exportId, 'completed', `/exports/${fileName}`);

            logger.info(`Export job ${job.id} completed`);
        } catch (error: any) {
            logger.error(`Export job ${job.id} failed: ${error.message}`);
            await ExportModel.updateStatus(exportId, 'failed');
            throw error;
        }
    },
    {
        connection: redisConfig,
    }
);
