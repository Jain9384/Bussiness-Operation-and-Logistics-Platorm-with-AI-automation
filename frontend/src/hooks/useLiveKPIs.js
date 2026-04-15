import { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5002';
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';
const POLL_INTERVAL_MS = 30000;

/**
 * useLiveKPIs
 *
 * Returns real-time KPI metrics from the backend via WebSocket (kpi_update events).
 * Falls back to REST polling when the socket is unavailable.
 *
 * Returns:
 *   kpis          — { totalRevenue, totalOrders, fulfillmentRate, slaBreaches, onTimePercentage, calculatedAt }
 *   connected     — WebSocket live?
 *   secondsAgo    — seconds since the last update
 *   lastUpdated   — Date of last successful update
 */
export function useLiveKPIs() {
    const [kpis, setKpis] = useState(null);
    const [connected, setConnected] = useState(false);
    const [secondsAgo, setSecondsAgo] = useState(0);
    const [lastUpdated, setLastUpdated] = useState(null);

    const socketRef = useRef(null);
    const pollRef = useRef(null);
    const tickRef = useRef(null);

    const applyKPIs = useCallback((data) => {
        if (data?.error) return; // keep previous on error
        setKpis(data);
        setLastUpdated(new Date(data.calculatedAt || Date.now()));
        setSecondsAgo(0);
    }, []);

    const pollREST = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE}/dashboard/kpi-metrics?period=month`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const json = await res.json();
                if (json.success) applyKPIs(json.data);
            }
        } catch (e) {
            console.warn('[useLiveKPIs] REST poll failed:', e.message);
        }
    }, [applyKPIs]);

    const stopPolling = useCallback(() => {
        if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    }, []);

    const startPolling = useCallback(() => {
        if (pollRef.current) return;
        pollREST();
        pollRef.current = setInterval(pollREST, POLL_INTERVAL_MS);
    }, [pollREST]);

    useEffect(() => {
        const socket = io(SOCKET_URL, {
            withCredentials: true,
            transports: ['websocket', 'polling'],
            reconnectionAttempts: Infinity,
            reconnectionDelay: 2000
        });
        socketRef.current = socket;

        socket.on('connect', () => { setConnected(true); stopPolling(); });
        socket.on('disconnect', () => { setConnected(false); startPolling(); });
        socket.on('connect_error', () => { setConnected(false); startPolling(); });
        socket.on('kpi_update', applyKPIs);

        // Fall back after 3s if socket didn't connect
        const fallbackTimer = setTimeout(() => {
            if (!socket.connected) startPolling();
        }, 3000);

        return () => {
            clearTimeout(fallbackTimer);
            socket.disconnect();
            stopPolling();
        };
    }, [applyKPIs, startPolling, stopPolling]);

    // "X seconds ago" ticker
    useEffect(() => {
        tickRef.current = setInterval(() => setSecondsAgo(s => s + 1), 1000);
        return () => clearInterval(tickRef.current);
    }, []);

    return { kpis, connected, secondsAgo, lastUpdated };
}
