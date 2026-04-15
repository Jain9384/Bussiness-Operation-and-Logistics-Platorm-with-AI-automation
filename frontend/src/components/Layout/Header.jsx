
import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import NotificationBell from '../Notifications/NotificationBell';

export default function Header() {
    const { currentUser, logout } = useAuth();
    return (
        <header className="bg-white shadow h-16 flex items-center justify-between px-6 fixed top-0 right-0 left-64 z-10">
            <h1 className="text-lg font-semibold text-gray-700">Platform Overview</h1>
            <div className="flex items-center gap-4">
                <NotificationBell />
                <span className="text-sm text-gray-600">{currentUser?.email}</span>
                <button onClick={() => logout()} className="text-sm text-red-600 hover:text-red-800">Logout</button>
            </div>
        </header>
    );
}
