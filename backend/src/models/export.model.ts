import { PrismaClient, Export } from '@prisma/client';
import { prisma } from '../config/db';

export const ExportModel = {
    create: async (data: any): Promise<Export> => {
        return prisma.export.create({ data });
    },
    findById: async (id: string, userId: string): Promise<Export | null> => {
        return prisma.export.findFirst({ where: { id, user_id: userId } });
    },
    findAllByUserId: async (userId: string): Promise<Export[]> => {
        return prisma.export.findMany({
            where: { user_id: userId },
            orderBy: { created_at: 'desc' },
        });
    },
    updateStatus: async (id: string, status: string, file_path?: string): Promise<Export> => {
        const data: any = { status };
        if (file_path) data.file_path = file_path;
        if (status === 'completed') data.completed_at = new Date();

        return prisma.export.update({ where: { id }, data });
    },
};
