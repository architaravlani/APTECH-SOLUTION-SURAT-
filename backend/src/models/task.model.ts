import { PrismaClient, Task } from '@prisma/client';
import { prisma } from '../config/db';

export const TaskModel = {
    create: async (data: any): Promise<Task> => {
        return prisma.task.create({ data });
    },
    findById: async (id: string): Promise<Task | null> => {
        return prisma.task.findUnique({ where: { id } });
    },
    update: async (id: string, data: any): Promise<Task> => {
        return prisma.task.update({ where: { id }, data });
    },
    findAllByUserId: async (userId: string): Promise<Task[]> => {
        return prisma.task.findMany({
            where: {
                project: {
                    owner_id: userId
                }
            },
            orderBy: { created_at: 'desc' },
            include: {
                project: {
                    select: {
                        name: true
                    }
                }
            }
        });
    },
    delete: async (id: string): Promise<Task> => {
        return prisma.task.delete({ where: { id } });
    },
};
