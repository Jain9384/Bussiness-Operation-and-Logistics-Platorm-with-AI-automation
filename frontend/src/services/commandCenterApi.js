import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

const api = axios.create({
    baseURL: `${API_URL}/command-center`,
    headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const commandCenterApi = {
    getInitialState: async () => {
        const response = await api.get('/state');
        return response.data;
    },

    triggerManualAction: async (action, module) => {
        const response = await api.post('/action', { action, module });
        return response.data;
    }
};
