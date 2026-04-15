import { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5002';
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';
const POLL_INTERVAL_MS = 30000;

/**
 * useBottleneckMonitor
 * 
 * Subscribes to real-time bottleneck_update events from the backend WebSocket.
 * Falls back to REST polling every 30s when the socket is disconnected.
 * 
 * Returns:
 *   bottlenecks    — latest bottleneck detection result
 *   riskAlerts     — latest risk alerts
 *   lastUpdated    — Date of last successful data update
 *   connected      — whether the WebSocket is currently live
 *   secondsAgo     — seconds since the last update (for the "X s ago" ticker)
 */
export function useBottleneckMonitor() {
    const [bottlenecks, setBottlenecks] = useState(null);
    const [riskAlerts, setRiskAlerts] = useState(null);
    const [summary, setSummary] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [connected, setConnected] = useState(false);
    const [secondsAgo, setSecondsAgo] = useState(0);

    const socketRef = useRef(null);
    const pollTimerRef = useRef(null);
    const tickTimerRef = useRef(null);

    // Helper: apply a bottleneck_update payload
    const applyUpdate = useCallback((data) => {
        if (data.error) return; // Graceful degradation – keep previous data
        if (data.bottlenecks) setBottlenecks(data.bottlenecks);
        if (data.riskAlerts) setRiskAlerts(data.riskAlerts);
        if (data.summary) setSummary(data.summary);
        setLastUpdated(new Date(data.scannedAt || data.timestamp || Date.now()));
        setSecondsAgo(0);
    }, []);

    // REST fallback poll
    const pollREST = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [bRes, rRes, oRes] = await Promise.all([
                fetch(`${API_BASE}/ai/bottlenecks`, { headers }),
                fetch(`${API_BASE}/ai/risk-alerts`, { headers }),
                fetch(`${API_BASE}/analytics/operational-intelligence`, { headers })
            ]);

            if (bRes.ok && rRes.ok && oRes.ok) {
                const [bJson, rJson, oJson] = await Promise.all([bRes.json(), rRes.json(), oRes.json()]);
                applyUpdate({
                    bottlenecks: oJson.data?.bottlenecks || bJson.data,
                    riskAlerts: oJson.data?.riskAlerts || rJson.data,
                    summary: oJson.data?.summary,
                    scannedAt: new Date().toISOString()
                });
            }
        } catch (err) {
            console.warn('[useBottleneckMonitor] REST poll failed:', err.message);
        }
    }, [applyUpdate]);

    // Start/stop polling fallback
    const startPolling = useCallback(() => {
        if (pollTimerRef.current) return;
        pollREST(); // Immediate first poll
        pollTimerRef.current = setInterval(pollREST, POLL_INTERVAL_MS);
    }, [pollREST]);

    const stopPolling = useCallback(() => {
        if (pollTimerRef.current) {
            clearInterval(pollTimerRef.current);
            pollTimerRef.current = null;
        }
    }, []);

    // WebSocket setup
    useEffect(() => {
        const socket = io(SOCKET_URL, {
            withCredentials: true,
            transports: ['websocket', 'polling'],
            reconnectionAttempts: Infinity,
            reconnectionDelay: 2000
        });
        socketRef.current = socket;

        socket.on('connect', () => {
            setConnected(true);
            stopPolling(); // WebSocket is live — no need for polling
        });

        socket.on('disconnect', () => {
            setConnected(false);
            startPolling(); // Fall back to polling when disconnected
        });

        socket.on('connect_error', () => {
            setConnected(false);
            startPolling();
        });

        socket.on('bottleneck_update', applyUpdate);
        socket.on('operational_intelligence_update', applyUpdate);

        // If socket doesn't connect within 3 seconds, start polling immediately
        const fallbackTimeout = setTimeout(() => {
            if (!socket.connected) {
                startPolling();
            }
        }, 3000);

        return () => {
            clearTimeout(fallbackTimeout);
            socket.disconnect();
            stopPolling();
            if (tickTimerRef.current) clearInterval(tickTimerRef.current);
        };
    }, [applyUpdate, startPolling, stopPolling]);

    // Seconds-ago ticker (updates every second)
    useEffect(() => {
        tickTimerRef.current = setInterval(() => {
            setSecondsAgo(prev => prev + 1);
        }, 1000);
        return () => clearInterval(tickTimerRef.current);
    }, []);

    return { bottlenecks, riskAlerts, summary, lastUpdated, connected, secondsAgo };
}
