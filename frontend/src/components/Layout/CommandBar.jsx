import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Icon, IconNames, Input, Tooltip } from '../ui';

/**
 * Command Bar - Top navigation and control center
 * 
 * Professional command bar with:
 * - Platform name + environment badge
 * - Global search (Cmd+K)
 * - Notification bell with badge
 * - System health indicator
 * - User profile dropdown
 */

const CommandBar = () => {
    const navigate = useNavigate();
    const { currentUser, logout } = useAuth();
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Environment detection (you can make this dynamic)
    const environment = process.env.NODE_ENV === 'production' ? 'PROD' : 'DEV';
    const envColor = environment === 'PROD' ? 'bg-status-success' : 'bg-status-warning';

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            // Implement global search logic
            console.log('Searching for:', searchQuery);
        }
    };

    const handleKeyDown = (e) => {
        // Cmd+K or Ctrl+K to focus search
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            document.getElementById('global-search')?.focus();
        }
    };

    React.useEffect(() => {
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <div className="h-command-bar bg-bg-secondary border-b border-border-default flex items-center px-6 fixed top-0 left-rail right-0 z-40">
            {/* Left Section - Platform name + environment */}
            <div className="flex items-center gap-3">
                <h1 className="text-h3 font-semibold text-text-primary">
                    Logistics AI
                </h1>
                <span className={`${envColor} text-bg-primary text-caption font-bold px-2 py-0.5 rounded`}>
                    {environment}
                </span>
            </div>

            {/* Center Section - Global search */}
            <div className="flex-1 max-w-2xl mx-auto">
                <form onSubmit={handleSearch} className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary">
                        <Icon name={IconNames.SEARCH} size="sm" />
                    </div>
                    <input
                        id="global-search"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search orders, products, employees... (⌘K)"
                        className="w-full bg-bg-tertiary border border-border-default text-text-primary placeholder-text-tertiary rounded-md pl-10 pr-4 py-2 text-body focus:outline-none focus:ring-2 focus:ring-border-focus focus:border-border-focus transition-all"
                    />
                </form>
            </div>

            {/* Right Section - Actions */}
            <div className="flex items-center gap-4">
                {/* Notification Bell */}
                <Tooltip content="Notifications" position="bottom">
                    <button
                        onClick={() => navigate('/notifications')}
                        className="relative p-2 text-text-tertiary hover:text-text-primary hover:bg-bg-hover rounded-md transition-all"
                    >
                        <Icon name={IconNames.BELL} size="md" />
                        {/* Badge count */}
                        <span className="absolute top-1 right-1 w-2 h-2 bg-severity-critical rounded-full" />
                    </button>
                </Tooltip>

                {/* System Health Indicator */}
                <Tooltip content="System Online" position="bottom">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-bg-tertiary rounded-md">
                        <div className="w-2 h-2 bg-status-active rounded-full animate-pulse" />
                        <span className="text-caption text-text-secondary">Online</span>
                    </div>
                </Tooltip>

                {/* User Profile Dropdown */}
                <div className="relative">
                    <Tooltip content="User Menu" position="bottom">
                        <button
                            onClick={() => setShowUserMenu(!showUserMenu)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-bg-tertiary hover:bg-bg-elevated rounded-md transition-all"
                        >
                            <div className="w-7 h-7 bg-primary rounded-full flex items-center justify-center">
                                <span className="text-white text-caption font-semibold">
                                    {currentUser?.email?.[0]?.toUpperCase() || 'U'}
                                </span>
                            </div>
                            <Icon
                                name={IconNames.CHEVRON_DOWN}
                                size="sm"
                                className="text-text-tertiary"
                            />
                        </button>
                    </Tooltip>

                    {/* Dropdown Menu */}
                    {showUserMenu && (
                        <>
                            {/* Backdrop */}
                            <div
                                className="fixed inset-0 z-10"
                                onClick={() => setShowUserMenu(false)}
                            />

                            {/* Menu */}
                            <div className="absolute right-0 top-full mt-2 w-56 bg-bg-elevated border border-border-default rounded-lg shadow-lg z-20 py-2">
                                <div className="px-4 py-2 border-b border-border-default">
                                    <p className="text-body font-medium text-text-primary truncate">
                                        {currentUser?.email || 'User'}
                                    </p>
                                    <p className="text-caption text-text-tertiary">
                                        {currentUser?.role || 'User'}
                                    </p>
                                </div>

                                <button
                                    onClick={() => {
                                        navigate('/settings');
                                        setShowUserMenu(false);
                                    }}
                                    className="w-full px-4 py-2 text-left text-body text-text-primary hover:bg-bg-hover transition-all flex items-center gap-2"
                                >
                                    <Icon name={IconNames.SETTINGS} size="sm" />
                                    Settings
                                </button>

                                <div className="border-t border-border-default my-1" />

                                <button
                                    onClick={() => {
                                        logout();
                                        setShowUserMenu(false);
                                    }}
                                    className="w-full px-4 py-2 text-left text-body text-severity-critical hover:bg-bg-hover transition-all"
                                >
                                    Logout
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CommandBar;
