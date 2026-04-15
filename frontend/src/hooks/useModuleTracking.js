import { useEffect } from 'react';
import { useRealtime } from './useRealtime';

/**
 * Custom hook to track module engagement
 * Emits an event to the backend when a module is accessed
 */
export const useModuleTracking = (moduleName) => {
    const { socket, isConnected } = useRealtime();

    useEffect(() => {
        if (isConnected && socket && moduleName) {
            // Get user from localStorage (consistent with app's auth pattern)
            const userStr = localStorage.getItem('user');
            let userId = null;
            
            if (userStr) {
                try {
                    const user = JSON.parse(userStr);
                    userId = user.user_id;
                } catch (e) {
                    console.error('Failed to parse user from localStorage', e);
                }
            }

            // Emit module activity event
            socket.emit('module_activity', {
                userId,
                module: moduleName,
                action: 'view',
                timestamp: Date.now()
            });

            console.log(`[Tracking] Module accessed: ${moduleName}`);
        }
    }, [isConnected, socket, moduleName]);
};

export default useModuleTracking;
