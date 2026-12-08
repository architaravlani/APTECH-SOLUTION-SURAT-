import { PrismaClient, Project, Task } from '@prisma/client';
import { prisma } from '../config/db';

export const ProjectModel = {
    create: async (data: any): Promise<Project> => {
        return prisma.project.create({ data });
    },
    findAllByUserId: async (userId: string): Promise<(Project & { _count: { tasks: number } })[]> => {
        return prisma.project.findMany({
            where: { owner_id: userId },
            include: {
                _count: {
                    select: { tasks: true },
                },
            },
            orderBy: { created_at: 'desc' },
        });
    },
    findById: async (id: string, userId: string): Promise<(Project & { tasks: Task[] }) | null> => {
        return prisma.project.findFirst({
            where: { id, owner_id: userId },
            include: {
                tasks: {
                    orderBy: { created_at: 'desc' },
                },
            },
        });
    },
    delete: async (id: string, userId: string): Promise<Project | null> => {
        // Check ownership
        const project = await prisma.project.findFirst({ where: { id, owner_id: userId } });
        if (!project) return null;
        return prisma.project.delete({ where: { id } });
    },
};
