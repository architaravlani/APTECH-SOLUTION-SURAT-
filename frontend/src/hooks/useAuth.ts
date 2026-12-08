import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth.service';
import type { LoginCredentials, RegisterCredentials } from '../types/auth';

export const useAuth = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<{ name: string; email: string } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem('token');
            const userData = localStorage.getItem('user');

            if (token && userData) {
                setUser(JSON.parse(userData));
            } else {
                setUser(null);
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    const login = async (credentials: LoginCredentials) => {
        try {
            const response = await authService.login(credentials);
            if (response.success) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user));
                setUser(response.data.user);
                navigate('/dashboard');
                return { success: true };
            }
            return { success: false, error: 'Login failed' };
        } catch (error: any) {
            return {
                success: false,
                error: error.response?.data?.error?.message || 'Login failed'
            };
        }
    };

    const register = async (credentials: RegisterCredentials) => {
        try {
            const response = await authService.register(credentials);
            if (response.success) {
                // Optional: Auto-login after register or just redirect
                navigate('/login');
                return { success: true };
            }
            return { success: false, error: 'Registration failed' };
        } catch (error: any) {
            return {
                success: false,
                error: error.response?.data?.error?.message || 'Registration failed'
            };
        }
    };

    const logout = () => {
        authService.logout();
        setUser(null);
        navigate('/login');
    };

    return {
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user
    };
};
