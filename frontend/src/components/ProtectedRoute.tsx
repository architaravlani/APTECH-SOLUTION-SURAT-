import { Navigate, Outlet } from 'react-router-dom';

export const ProtectedRoute = () => {
    const token = localStorage.getItem('token');

    // Simple check - if valid token exists (could add expiry check)
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};
