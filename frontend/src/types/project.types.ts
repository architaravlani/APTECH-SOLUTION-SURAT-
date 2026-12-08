import type { Task } from './task.types';

/**
 * Represents a Project in the system.
 * 
 * @property id - Unique identifier for the project (UUID).
 * @property name - Display name of the project.
 * @property description - Optional details or summary of the project.
 * @property created_at - ISO timestamp of when the project was created.
 * @property tasks - Optional array of tasks associated with this project.
 * @property _count - Optional metadata containing counts (e.g., number of tasks).
 */
export interface Project {
    id: string;
    name: string;
    description?: string;
    created_at: string;
    tasks?: Task[];
    _count?: { tasks: number };
}

/**
 * Represents a Data Export job for a project.
 * 
 * @property id - Unique identifier for the export job.
 * @property project_id - ID of the project being exported.
 * @property user_id - ID of the user who requested the export.
 * @property status - Current state of the export job (pending, processing, completed, failed).
 * @property file_path - URL/Path to the generated file (if completed).
 * @property created_at - ISO timestamp of when the export was requested.
 * @property completed_at - ISO timestamp of when the export finished (if applicable).
 */
export interface Export {
    id: string;
    project_id: string;
    user_id: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    file_path: string | null;
    created_at: string;
    completed_at: string | null;
}
