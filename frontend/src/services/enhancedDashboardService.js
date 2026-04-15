import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

// Create axios instance with auth interceptor
const api = axios.create({
    baseURL: API_BASE_URL
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

/**
 * AI Insights API Service
 */
export const aiInsightsAPI = {
    /**
     * Get demand forecast
     */
    getDemandForecast: async (period = 7) => {
        const response = await api.get(`/ai/demand-forecast`, {
            params: { period }
        });
        return response.data;
    },

    /**
     * Detect bottlenecks
     */
    getBottlenecks: async () => {
        const response = await api.get(`/ai/bottlenecks`);
        return response.data;
    },

    /**
     * Get risk alerts
     */
    getRiskAlerts: async () => {
        const response = await api.get(`/ai/risk-alerts`);
        return response.data;
    },

    /**
     * Get recommendations
     */
    getRecommendations: async () => {
        const response = await api.get(`/ai/recommendations`);
        return response.data;
    },

    /**
     * Explain a specific risk
     */
    explainRisk: async (riskType, contextData) => {
        const response = await api.post(`/ai/explain`, { riskType, contextData });
        return response.data;
    },

    /**
     * Execute a specific risk action
     */
    executeRiskAction: async (riskId, actionDetails) => {
        const response = await api.post('/ai/execute-risk-action', { riskId, actionDetails });
        return response.data;
    },

    /**
     * Query the system (Chat)
     */
    querySystem: async (prompt, history = [], language = 'en') => {
        const response = await api.post(`/ai/query`, { prompt, history, language });
        return response.data;
    },

    /**
     * Get Executive Summary
     */
    getExecutiveSummary: async () => {
        const response = await api.get(`/ai/summary`);
        return response.data;
    }
};

/**
 * User Management API Service
 */
export const userManagementAPI = {
    /**
     * Create new user
     */
    createUser: async (userData) => {
        const response = await api.post(`/user-management/create`, userData);
        return response.data;
    },

    /**
     * List users
     */
    listUsers: async (params = {}) => {
        const response = await api.get(`/user-management/list`, { params });
        return response.data;
    },

    /**
     * Update user role
     */
    updateUserRole: async (userId, role) => {
        const response = await api.put(`/user-management/${userId}/role`, { role });
        return response.data;
    },

    /**
     * Deactivate user
     */
    deactivateUser: async (userId) => {
        const response = await api.put(`/user-management/${userId}/deactivate`);
        return response.data;
    },

    /**
     * Activate user
     */
    activateUser: async (userId) => {
        const response = await api.put(`/user-management/${userId}/activate`);
        return response.data;
    },

    /**
     * Get user activity statistics
     */
    getUserActivity: async () => {
        const response = await api.get(`/user-management/activity`);
        return response.data;
    }
};

export default { aiInsightsAPI, userManagementAPI };
