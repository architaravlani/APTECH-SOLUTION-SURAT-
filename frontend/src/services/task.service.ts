import api from '../lib/axios';
import type { Task } from '../types';

export const taskService = {
    create: async (data: Partial<Task> & { project_id: string }) => {
        const response = await api.post('/tasks', data);
        return response.data;
    },

    update: async (id: string, data: Partial<Task>) => {
        const response = await api.patch(`/tasks/${id}`, data);
        return response.data;
    },

    delete: async (id: string) => {
        const response = await api.delete(`/tasks/${id}`);
        return response.data;
    },
};
