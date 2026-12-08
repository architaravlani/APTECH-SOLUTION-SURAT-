import api from '../lib/axios';
import type { User } from '../types';

export const userService = {
    getAll: async () => {
        const response = await api.get<{ success: boolean; data: User[] }>('/users');
        return response.data.data;
    }
};
