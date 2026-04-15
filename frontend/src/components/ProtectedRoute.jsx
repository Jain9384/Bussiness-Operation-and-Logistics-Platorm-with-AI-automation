import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ roles = [] }) {
    const { currentUser, loading } = useAuth();

    if (loading) {
        console.log('ProtectedRoute: loading...');
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    console.log('ProtectedRoute:', { currentUser, roles, path: window.location.pathname });

    if (!currentUser) {
        console.log('ProtectedRoute: No user, redirecting to login');
        return <Navigate to="/login" replace />;
    }

    if (roles.length > 0 && !roles.includes(currentUser.role)) {
        // Redirect to dashboard or customized unauthorized page
        // For now, redirect to dashboard which everyone should access, or simple "Not Authorized" message
        console.warn(`User role ${currentUser.role} not authorized. Required: ${roles.join(', ')}`);
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center p-8 bg-red-50 rounded-lg">
                    <h2 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h2>
                    <p className="text-gray-700">Role <strong>{currentUser.role}</strong> does not have permission to view this page.</p>
                </div>
            </div>
        );
        // return <Navigate to="/" replace />;
    }

    console.log('ProtectedRoute: Access granted, rendering Outlet');
    return <Outlet />;
}
