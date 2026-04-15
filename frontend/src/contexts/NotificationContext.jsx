import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const NotificationContext = createContext();

export const useNotification = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotification must be used within NotificationProvider');
    }
    return context;
};

export const NotificationProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [preferences, setPreferences] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Toast Management
    const addNotification = useCallback((type, message, duration = 5000) => {
        const id = Math.random().toString(36).substr(2, 9);
        setToasts(prev => [...prev, { id, type, message }]);

        if (duration) {
            setTimeout(() => {
                removeNotification(id);
            }, duration);
        }
    }, []);

    const removeNotification = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

    // Fetch notifications
    const fetchNotifications = useCallback(async (filters = {}) => {
        try {
            setLoading(true);
            setError(null);

            const token = localStorage.getItem('token');
            const params = new URLSearchParams();

            if (filters.category) params.append('category', filters.category);
            if (filters.priority) params.append('priority', filters.priority);
            if (filters.unread_only) params.append('unread_only', 'true');
            if (filters.limit) params.append('limit', filters.limit);

            const response = await axios.get(`${API_BASE}/notifications?${params}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setNotifications(response.data.data);
            return response.data.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch notifications');
            return [];
        } finally {
            setLoading(false);
        }
    }, [API_BASE]);

    // Fetch unread count
    const fetchUnreadCount = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE}/notifications/unread-count`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setUnreadCount(response.data.count);
            return response.data.count;
        } catch (err) {
            console.error('Error fetching unread count:', err);
            return 0;
        }
    }, [API_BASE]);

    // Mark as read
    const markAsRead = useCallback(async (notificationId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_BASE}/notifications/${notificationId}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Update local state
            setNotifications(prev => prev.map(n =>
                n.notification_id === notificationId
                    ? { ...n, read_at: new Date() }
                    : n
            ));

            // Update unread count
            fetchUnreadCount();
        } catch (err) {
            console.error('Error marking as read:', err);
        }
    }, [API_BASE, fetchUnreadCount]);

    // Acknowledge notification
    const acknowledgeNotification = useCallback(async (notificationId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_BASE}/notifications/${notificationId}/acknowledge`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Update local state
            setNotifications(prev => prev.map(n =>
                n.notification_id === notificationId
                    ? { ...n, acknowledged_at: new Date() }
                    : n
            ));
        } catch (err) {
            console.error('Error acknowledging notification:', err);
        }
    }, [API_BASE]);

    // Archive notification
    const archiveNotification = useCallback(async (notificationId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_BASE}/notifications/${notificationId}/archive`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Remove from local state
            setNotifications(prev => prev.filter(n => n.notification_id !== notificationId));
            fetchUnreadCount();
        } catch (err) {
            console.error('Error archiving notification:', err);
        }
    }, [API_BASE, fetchUnreadCount]);

    // Bulk mark as read
    const bulkMarkAsRead = useCallback(async (notificationIds) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_BASE}/notifications/bulk-read`, {
                notification_ids: notificationIds
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Update local state
            setNotifications(prev => prev.map(n =>
                notificationIds.includes(n.notification_id)
                    ? { ...n, read_at: new Date() }
                    : n
            ));

            fetchUnreadCount();
        } catch (err) {
            console.error('Error bulk marking as read:', err);
        }
    }, [API_BASE, fetchUnreadCount]);

    // Fetch preferences
    const fetchPreferences = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE}/notifications/preferences`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setPreferences(response.data.data);
            return response.data.data;
        } catch (err) {
            console.error('Error fetching preferences:', err);
            return null;
        }
    }, [API_BASE]);

    // Update preferences
    const updatePreferences = useCallback(async (newPreferences) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(`${API_BASE}/notifications/preferences`, newPreferences, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setPreferences(response.data.data);
            return response.data.data;
        } catch (err) {
            console.error('Error updating preferences:', err);
            throw err;
        }
    }, [API_BASE]);

    // Poll for new notifications every 10 seconds
    useEffect(() => {
        fetchUnreadCount();

        const interval = setInterval(() => {
            fetchUnreadCount();
        }, 10000); // 10 seconds

        return () => clearInterval(interval);
    }, [fetchUnreadCount]);

    const value = {
        notifications,
        unreadCount,
        preferences,
        loading,
        error,
        toasts,
        addNotification,
        removeNotification,
        fetchNotifications,
        fetchUnreadCount,
        markAsRead,
        acknowledgeNotification,
        archiveNotification,
        bulkMarkAsRead,
        fetchPreferences,
        updatePreferences
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
};
