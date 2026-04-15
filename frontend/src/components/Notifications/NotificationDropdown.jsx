import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useNotification } from '../../contexts/NotificationContext';
import './NotificationDropdown.css';

const NotificationDropdown = ({ onClose }) => {
    const { notifications, fetchNotifications, markAsRead } = useNotification();

    useEffect(() => {
        fetchNotifications({ limit: 5 });
    }, [fetchNotifications]);

    const handleNotificationClick = (notification) => {
        if (!notification.read_at) {
            markAsRead(notification.notification_id);
        }
    };

    const getPriorityColor = (priority) => {
        const colors = {
            low: '#10b981',
            medium: '#3B82F6',
            high: '#ef4444',
            critical: '#dc2626'
        };
        return colors[priority] || '#6b7280';
    };

    const getCategoryIcon = (category) => {
        const icons = {
            inventory: '📦',
            risk: '⚠️',
            revenue: '📉',
            system: '⚙️'
        };
        return icons[category] || '📬';
    };

    const formatTimeAgo = (date) => {
        const seconds = Math.floor((new Date() - new Date(date)) / 1000);

        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        return `${Math.floor(seconds / 86400)}d ago`;
    };

    return (
        <div className="notification-dropdown">
            <div className="dropdown-header">
                <h3>Notifications</h3>
                <Link to="/notifications" onClick={onClose}>View All</Link>
            </div>

            <div className="notification-list">
                {notifications.length === 0 ? (
                    <div className="empty-state">
                        <p>No notifications</p>
                    </div>
                ) : (
                    notifications.slice(0, 5).map(notification => (
                        <div
                            key={notification.notification_id}
                            className={`notification-item ${!notification.read_at ? 'unread' : ''}`}
                            onClick={() => handleNotificationClick(notification)}
                        >
                            <div className="notification-icon">
                                {getCategoryIcon(notification.category)}
                            </div>
                            <div className="notification-content">
                                <div className="notification-title">{notification.title}</div>
                                <div className="notification-message">{notification.message}</div>
                                <div className="notification-meta">
                                    <span
                                        className="priority-badge"
                                        style={{ backgroundColor: getPriorityColor(notification.priority) }}
                                    >
                                        {notification.priority}
                                    </span>
                                    <span className="time-ago">{formatTimeAgo(notification.created_at)}</span>
                                </div>
                            </div>
                            {!notification.read_at && <div className="unread-dot"></div>}
                        </div>
                    ))
                )}
            </div>

            {notifications.length > 0 && (
                <div className="dropdown-footer">
                    <Link to="/notifications" onClick={onClose}>
                        View all notifications →
                    </Link>
                </div>
            )}
        </div>
    );
};

export default NotificationDropdown;
