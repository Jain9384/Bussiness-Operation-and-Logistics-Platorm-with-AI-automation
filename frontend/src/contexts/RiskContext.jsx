import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';

const RiskContext = createContext();

export const useRisk = () => {
    const context = useContext(RiskContext);
    if (!context) {
        throw new Error('useRisk must be used within RiskProvider');
    }
    return context;
};

export const RiskProvider = ({ children }) => {
    const [currentRisks, setCurrentRisks] = useState([]);
    const [riskHistory, setRiskHistory] = useState([]);
    const [dashboardSummary, setDashboardSummary] = useState(null);
    const [unacknowledgedAlerts, setUnacknowledgedAlerts] = useState([]);
    const [escalatedAlerts, setEscalatedAlerts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [socket, setSocket] = useState(null);
    const [deliveryRisks, setDeliveryRisks] = useState([]);
    const [orderRisks, setOrderRisks] = useState([]);
    const [inventoryRisks, setInventoryRisks] = useState([]);
    const [allRisks, setAllRisks] = useState([]);

    const API_BASE = '/api';
    const SOCKET_URL = window.location.origin;


    /**
     * Fetch current active risks
     */
    const fetchCurrentRisks = useCallback(async (filters = {}) => {
        try {
            setLoading(true);
            setError(null);

            const params = new URLSearchParams();
            if (filters.risk_type) params.append('risk_type', filters.risk_type);
            if (filters.severity) params.append('severity', filters.severity);
            if (filters.min_score) params.append('min_score', filters.min_score);

            const response = await axios.get(`${API_BASE}/risks?${params}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });

            setCurrentRisks(response.data.data);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch current risks');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [API_BASE]);

    /**
     * Fetch risk dashboard summary
     */
    const fetchDashboardSummary = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await axios.get(`${API_BASE}/risks/dashboard`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });

            setDashboardSummary(response.data.data);
            return response.data.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch dashboard summary');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [API_BASE]);

    /**
     * Fetch live risk score
     */
    const fetchRiskStats = useCallback(async () => {
        try {
            const response = await axios.get(`${API_BASE}/risks/stats`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setDashboardSummary(response.data.data);
            return response.data.data;
        } catch (err) {
            console.error('Failed to fetch risk stats:', err);
            return null;
        }
    }, [API_BASE]);

    const fetchLiveRiskScore = useCallback(async () => {
        try {
            const response = await axios.get(`${API_BASE}/risks/stats`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            const stats = response.data.data;
            return {
                riskScore: stats.average_score?.[0]?.avgScore || 0,
                status: stats.critical > 0 ? 'Critical' : (stats.high > 0 ? 'High' : 'Stable')
            };
        } catch (err) {
            console.error('Failed to fetch live risk score:', err);
            return { riskScore: 0, status: 'Offline' };
        }
    }, [API_BASE]);

    /**
     * Fetch 24-hour risk trajectory history
     */
    const fetchLiveRiskHistory = useCallback(async () => {
        try {
            const response = await axios.get(`${API_BASE}/risks/score/history`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            const raw = response.data.data;
            
            // Return live data only - NO MATH.RANDOM fallback
            if (Array.isArray(raw)) return raw;
            
            // If API returns single stats object instead of trajectory array, 
            // the chart will correctly show "Awaiting Telemetry"
            return [];
        } catch (err) {
            console.error('Failed to fetch live risk history:', err);
            return [];
        }
    }, [API_BASE]);

    /**
     * Fetch risk history
     */
    const fetchRiskHistory = useCallback(async (days = 7, filters = {}) => {
        try {
            setLoading(true);
            setError(null);

            const params = new URLSearchParams({ days: days.toString() });
            if (filters.risk_type) params.append('risk_type', filters.risk_type);
            if (filters.severity) params.append('severity', filters.severity);

            const response = await axios.get(`${API_BASE}/risks/history?${params}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });

            setRiskHistory(response.data.data.risks);
            return response.data.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch risk history');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [API_BASE]);

    /**
     * Fetch unacknowledged alerts
     */
    const fetchUnacknowledgedAlerts = useCallback(async (severity = null) => {
        try {
            const params = severity ? `?severity=${severity}` : '';
            const response = await axios.get(`${API_BASE}/risks/alerts/unacknowledged${params}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });

            setUnacknowledgedAlerts(response.data.data);
            return response.data.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch unacknowledged alerts');
            throw err;
        }
    }, [API_BASE]);

    /**
     * Fetch escalated alerts
     */
    const fetchEscalatedAlerts = useCallback(async () => {
        try {
            const response = await axios.get(`${API_BASE}/risks/alerts/escalated`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });

            setEscalatedAlerts(response.data.data);
            return response.data.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch escalated alerts');
            throw err;
        }
    }, [API_BASE]);

    /**
     * Acknowledge an alert
     */
    const acknowledgeAlert = useCallback(async (alertId) => {
        try {
            const response = await axios.post(
                `${API_BASE}/risks/alerts/${alertId}/acknowledge`,
                {},
                { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
            );

            // Refresh alerts
            await fetchUnacknowledgedAlerts();
            await fetchDashboardSummary();

            return response.data.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to acknowledge alert');
            throw err;
        }
    }, [API_BASE, fetchUnacknowledgedAlerts, fetchDashboardSummary]);

    /**
     * Resolve an alert
     */
    const resolveAlert = useCallback(async (alertId) => {
        try {
            const response = await axios.post(
                `${API_BASE}/risks/alerts/${alertId}/resolve`,
                {},
                { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
            );

            // Refresh data
            await fetchCurrentRisks();
            await fetchUnacknowledgedAlerts();
            await fetchDashboardSummary();

            return response.data.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to resolve alert');
            throw err;
        }
    }, [API_BASE, fetchCurrentRisks, fetchUnacknowledgedAlerts, fetchDashboardSummary]);

    /**
     * Resolve a risk
     */
    const resolveRisk = useCallback(async (riskId) => {
        try {
            const response = await axios.post(
                `${API_BASE}/risks/${riskId}/resolve`,
                {},
                { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
            );

            // Refresh risks
            await fetchCurrentRisks();
            await fetchDashboardSummary();

            return response.data.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to resolve risk');
            throw err;
        }
    }, [API_BASE, fetchCurrentRisks, fetchDashboardSummary]);

    /**
     * Trigger manual risk scan
     */
    const triggerRiskScan = useCallback(async () => {
        try {
            setLoading(true);
            const response = await axios.post(
                `${API_BASE}/risks/scan`,
                {},
                { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
            );

            // Refresh all data
            await fetchCurrentRisks();
            await fetchDashboardSummary();

            return response.data.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to trigger risk scan');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [API_BASE, fetchCurrentRisks, fetchDashboardSummary]);

    /**
     * Fetch product risks
     */
    const fetchProductRisks = useCallback(async (filters = {}) => {
        try {
            const params = new URLSearchParams();
            if (filters.risk_level) params.append('risk_level', filters.risk_level);
            if (filters.limit) params.append('limit', filters.limit);

            const response = await axios.get(`${API_BASE}/products/risk-assessment?${params}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });

            return response.data.data || [];
        } catch (err) {
            console.error('Failed to fetch product risks:', err);
            return [];
        }
    }, [API_BASE]);

    /**
     * Fetch order risks (real delivery risks)
     */
    const fetchOrderRisks = useCallback(async () => {
        try {
            const response = await axios.get(`${API_BASE}/risks/orders`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setOrderRisks(response.data.data || []);
            return response.data.data;
        } catch (err) {
            console.error('Failed to fetch order risks:', err);
            return [];
        }
    }, [API_BASE]);

    /**
     * Fetch inventory risks
     */
    const fetchInventoryRisks = useCallback(async () => {
        try {
            const response = await axios.get(`${API_BASE}/risks/inventory`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setInventoryRisks(response.data.data || []);
            return response.data.data;
        } catch (err) {
            console.error('Failed to fetch inventory risks:', err);
            return [];
        }
    }, [API_BASE]);

    /**
     * Fetch all aggregated risks (Enterprise Unified)
     */
    const fetchAllRisks = useCallback(async () => {
        try {
            const response = await axios.get(`${API_BASE}/risks`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            if (response.data.success) {
                const risks = response.data.data || [];
                setAllRisks(risks);
                // We intentionally don't setOrderRisks here to avoid mixed/conflicted generic risk injection
                setInventoryRisks(risks.filter(r => (r.module || '').toUpperCase() === 'INVENTORY' || (r.risk_type || '').includes('Low Stock')));
                return risks;
            }
        } catch (err) {
            console.error('Failed to fetch all risks:', err);
            return [];
        }
    }, [API_BASE]);

    const refreshAll = useCallback(async () => {
        await Promise.all([
            fetchCurrentRisks(),
            fetchDashboardSummary(),
            fetchUnacknowledgedAlerts(),
            fetchEscalatedAlerts(),
            fetchAllRisks(),
            fetchOrderRisks(),
            fetchInventoryRisks()
        ]);
    }, [fetchCurrentRisks, fetchDashboardSummary, fetchUnacknowledgedAlerts, fetchEscalatedAlerts, fetchAllRisks, fetchOrderRisks, fetchInventoryRisks]);

    // Initialize WebSockets
    useEffect(() => {
        const newSocket = io(SOCKET_URL, {
            withCredentials: true,
            transports: ['websocket']
        });

        newSocket.on('connect', () => {
            console.log('Connected to Risk WebSocket');
            refreshAll();
        });

        newSocket.on('risk_updated', (update) => {
            console.log('Real-time risk update received:', update);
            refreshAll();
        });

        // New specific Enterprise events
        newSocket.on('inventory_risk', (data) => {
            console.log('🚀 [Socket] Inventory Risk Alert:', data);
            refreshAll();
        });

        newSocket.on('order_risk_update', (data) => {
            console.log('📦 [Socket] Order Risk Update:', data);
            refreshAll();
        });

        setSocket(newSocket);
        
        // Initial fetch
        refreshAll();

        return () => newSocket.close();
    }, [refreshAll, SOCKET_URL]);

    const value = {
        // State
        currentRisks,
        riskHistory,
        dashboardSummary,
        unacknowledgedAlerts,
        escalatedAlerts,
        deliveryRisks,
        orderRisks,
        inventoryRisks,
        allRisks,
        setDeliveryRisks,
        loading,
        error,

        // Actions
        fetchCurrentRisks,
        fetchDashboardSummary,
        fetchRiskHistory,
        fetchUnacknowledgedAlerts,
        fetchEscalatedAlerts,
        acknowledgeAlert,
        resolveAlert,
        resolveRisk,
        triggerRiskScan,
        refreshAll,
        fetchProductRisks,      // NEW
        fetchInventoryRisks,     // NEW
        fetchOrderRisks,        // NEW
        fetchAllRisks,          // NEW
        fetchRiskStats,         // NEW
        fetchLiveRiskScore,
        fetchLiveRiskHistory,
        socket
    };

    return (
        <RiskContext.Provider value={value}>
            {children}
        </RiskContext.Provider>
    );
};
