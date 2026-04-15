import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRealtime } from './useRealtime';

/**
 * Enterprise real-time hook for analytical dashboard modules.
 * Connects via WebSocket for push updates and falls back to HTTP polling.
 */
export function useRealtimeDashboard(moduleName, initialData = null, disableInitialFetch = false) {
    const [data, setData] = useState(initialData);
    const [status, setStatus] = useState(initialData ? 'live' : 'connecting');
    const { socket, isConnected } = useRealtime();

    // 1. Sync with initialData if it changes (Bulk Hydration)
    useEffect(() => {
        if (initialData !== undefined && initialData !== null) {
            setData(initialData);
            setStatus('live');
        }
    }, [initialData]);

    // 2. Initial Fetch (only if no initialData provided and not disabled)
    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            if (data || disableInitialFetch) return; // Skip if we already have data or fetching is disabled
            
            try {
                const res = await axios.get(`/api/dashboard/${moduleName}`);
                if (res.data.success && isMounted) {
                    setData(res.data.data);
                    setStatus(isConnected ? 'live' : 'fallback');
                }
            } catch (err) {
                console.error(`[Dashboard Hook] Fallback fetch failed for ${moduleName}:`, err.message);
                if (isMounted) setStatus('fallback');
            }
        };

        if (!data && !disableInitialFetch) {
            fetchData();
        }

        // 3. Poll fallback every 10s if WS is not active
        const poll = setInterval(() => {
            if (!isConnected || !socket) {
                fetchData();
            }
        }, 10000);

        // 4. Listen for WebSocket updates
        if (socket && isConnected) {
            const handleUpdate = (payload) => {
                if (payload.module === moduleName && isMounted) {
                    console.log(`[Dashboard Hook] WS Update for ${moduleName}`);
                    setData(payload.data);
                    setStatus('live');
                }
            };

            socket.on('dashboard_update', handleUpdate);

            return () => {
                isMounted = false;
                socket.off('dashboard_update', handleUpdate);
                clearInterval(poll);
            };
        }

        return () => {
            isMounted = false;
            clearInterval(poll);
        };
    }, [moduleName, socket, isConnected, !!data]);

    return { data, status, isLoading: data === null };
}
