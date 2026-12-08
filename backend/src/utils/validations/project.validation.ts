import { z } from 'zod';

export const createProjectSchema = z.object({
    body: z.object({
        name: z.string().min(3),
        description: z.string().optional(),
    }),
});
