import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

// Create axios instance with auth header if token exists
const api = axios.create({
    baseURL: `${API_URL}/unified-risks`,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add interceptor for attaching auth token
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const unifiedRisksApi = {
    getDashboardStats: async () => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    },

    getTimeline: async (hours = 24) => {
        const response = await api.get(`/timeline?hours=${hours}`);
        return response.data;
    },

    getRisks: async (params = {}) => {
        // Build query string
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.append(key, value);
            }
        });

        const response = await api.get(`/?${searchParams.toString()}`);
        return response.data;
    },

    getPredictions: async (horizonHours = 24) => {
        const response = await api.get(`/predictions?horizon_hours=${horizonHours}`);
        return response.data;
    },

    applyMitigation: async (riskId, mitigationData) => {
        const response = await api.post(`/${riskId}/mitigate`, mitigationData);
        return response.data;
    },

    triggerCollection: async () => {
        const response = await api.post('/collect');
        return response.data;
    }
};
