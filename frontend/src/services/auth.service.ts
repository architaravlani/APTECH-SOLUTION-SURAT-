import api from '../lib/axios';
import type { LoginCredentials, RegisterCredentials, AuthResponse } from '../types/auth';

export const authService = {
    login: async (credentials: LoginCredentials) => {
        const response = await api.post<AuthResponse>('/auth/login', credentials);
        return response.data;
    },

    register: async (credentials: RegisterCredentials) => {
        const response = await api.post<AuthResponse>('/auth/register', credentials);
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },
};
