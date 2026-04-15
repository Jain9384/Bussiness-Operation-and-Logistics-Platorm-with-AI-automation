import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5002/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add request interceptor to include auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Dashboard API methods
export const dashboardAPI = {
    // Get dashboard summary statistics
    getSummary: async () => {
        const response = await api.get('/dashboard/summary');
        return response.data;
    },

    // Get real-time operational metrics
    getRealtimeMetrics: async (period = 'month') => {
        const response = await api.get(`/dashboard/realtime-metrics?period=${period}`);
        return response.data;
    },

    // Get delivery performance data
    getDeliveryPerformance: async (period = 'week') => {
        const response = await api.get(`/dashboard/delivery-performance?period=${period}`);
        return response.data;
    },

    // Get inventory status breakdown
    getInventoryStatus: async () => {
        const response = await api.get('/dashboard/inventory-status');
        return response.data;
    },

    // Get AI automation insights
    getAIInsights: async () => {
        const response = await api.get('/dashboard/ai-insights');
        return response.data;
    },

    // Get recent alerts
    getRecentAlerts: async (limit = 4) => {
        const response = await api.get(`/dashboard/recent-alerts?limit=${limit}`);
        return response.data;
    },

    // Get order metrics
    getOrderMetrics: async (timeRange = '7d') => {
        const response = await api.get(`/dashboard/order-metrics?timeRange=${timeRange}`);
        return response.data;
    },

    // Get filtered orders
    getOrders: async (filters = {}) => {
        const params = new URLSearchParams(filters);
        const response = await api.get(`/dashboard/orders?${params.toString()}`);
        return response.data;
    },

    // Get sales and revenue analytics
    getSalesAnalytics: async (range = 'week') => {
        const response = await api.get(`/dashboard/sales?range=${range}`);
        return response.data;
    }
};

export default dashboardAPI;
