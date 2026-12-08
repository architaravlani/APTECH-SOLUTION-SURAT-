import api from '../lib/axios';
import type { Project, Export } from '../types';

export const projectService = {
    getAll: async () => {
        const response = await api.get<{ success: boolean; data: Project[] }>('/projects');
        return response.data.data;
    },

    getById: async (id: string) => {
        const response = await api.get<{ success: boolean; data: Project }>(`/projects/${id}`);
        return response.data.data;
    },

    create: async (data: { name: string; description?: string }) => {
        const response = await api.post<{ success: boolean; data: Project }>('/projects', data);
        return response.data.data;
    },

    exportProject: async (id: string) => {
        const response = await api.post<{ success: boolean; data: { id: string } }>(`/projects/${id}/export`, {});
        return response.data.data;
    },

    getExportStatus: async (exportId: string) => {
        const response = await api.get<{ success: boolean; data: Export }>(`/exports/${exportId}`);
        return response.data.data;
    },

    getExports: async () => {
        const response = await api.get<{ success: boolean; data: Export[] }>('/exports');
        return response.data.data;
    }
};
