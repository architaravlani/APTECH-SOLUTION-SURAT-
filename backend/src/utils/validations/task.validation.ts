import { z } from 'zod';

export const createTaskSchema = z.object({
    body: z.object({
        project_id: z.string().uuid(),
        title: z.string().min(1),
        description: z.string().optional(),
        status: z.enum(['todo', 'in_progress', 'done']).optional(),
        priority: z.enum(['low', 'medium', 'high']).optional(),
        due_date: z.string().optional().refine((date) => {
            if (!date) return true;
            return new Date(date) >= new Date(new Date().setHours(0, 0, 0, 0));
        }, { message: "Due date cannot be in the past" }),
    }),
});

export const updateTaskSchema = z.object({
    body: z.object({
        title: z.string().min(1).optional(),
        description: z.string().optional(),
        status: z.enum(['todo', 'in_progress', 'done']).optional(),
        priority: z.enum(['low', 'medium', 'high']).optional(),
        assigned_to: z.string().uuid().optional(),
        due_date: z.string().optional().refine((date) => {
            if (!date) return true;
            return new Date(date) >= new Date(new Date().setHours(0, 0, 0, 0));
        }, { message: "Due date cannot be in the past" }),
    }),
});
