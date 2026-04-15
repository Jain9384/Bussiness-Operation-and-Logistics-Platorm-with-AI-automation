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

// Alert API methods
export const alertAPI = {
    // Get all alerts with optional filters
    getAlerts: async (filters = {}) => {
        const params = new URLSearchParams();
        if (filters.status) params.append('status', filters.status);
        if (filters.severity) params.append('severity', filters.severity);
        if (filters.assigned_to) params.append('assigned_to', filters.assigned_to);

        const queryString = params.toString();
        const url = queryString ? `/alerts?${queryString}` : '/alerts';

        const response = await api.get(url);
        return response.data;
    },

    // Get alert by ID
    getAlertById: async (alertId) => {
        const response = await api.get(`/alerts/${alertId}`);
        return response.data;
    },

    // Acknowledge an alert
    acknowledgeAlert: async (alertId, acknowledgedBy) => {
        const response = await api.put(`/alerts/${alertId}/acknowledge`, {
            acknowledged_by: acknowledgedBy
        });
        return response.data;
    },

    // Resolve an alert
    resolveAlert: async (alertId) => {
        const response = await api.put(`/alerts/${alertId}/resolve`);
        return response.data;
    },

    // Create a new alert
    createAlert: async (alertData) => {
        const response = await api.post('/alerts', alertData);
        return response.data;
    }
};

export default alertAPI;
