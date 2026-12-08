import { PrismaClient, User, Project, Export, Task } from '@prisma/client';
import { prisma } from '../config/db';

export const UserModel = {
    create: async (data: any): Promise<User> => {
        console.log('Repo: Creating user', data.email);
        return prisma.user.create({ data });
    },
    findByEmail: async (email: string): Promise<User | null> => {
        console.log('Repo: Finding email', email);
        try {
            const user = await prisma.user.findUnique({ where: { email } });
            console.log('Repo: Found user', user ? 'yes' : 'no');
            return user;
        } catch (e: any) {
            console.error('Repo: Find email error', e);
            throw e;
        }
    },
    findById: async (id: string): Promise<User | null> => {
        return prisma.user.findUnique({ where: { id } });
    },
};
