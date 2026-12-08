/**
 * Represents a Task within a Project.
 * 
 * @property id - Unique identifier for the task (UUID).
 * @property title - Short title or summary of the task.
 * @property description - Detailed explanation of the task (optional).
 * @property status - Current workflow state (todo, in_progress, done).
 * @property priority - Urgency level (low, medium, high).
 * @property assigned_to - User ID of the assignee (optional).
 * @property due_date - ISO date string for the deadline (optional).
 * @property created_at - ISO timestamp of creation.
 */
export interface Task {
    id: string;
    title: string;
    description?: string;
    status: 'todo' | 'in_progress' | 'done';
    priority: 'low' | 'medium' | 'high';
    assigned_to?: string;
    due_date?: string;
    created_at: string;
}
