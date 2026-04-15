import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

// Create axios instance with auth token
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Logistics Intelligence API
export const logisticsAPI = {
    getAll: (params) => api.get('/logistics', { params }),
};

// Tracking API
export const trackingAPI = {
    getAll: (params) => api.get('/tracking', { params }),
    getById: (id) => api.get(`/tracking/${id}`),
    create: (data) => api.post('/tracking', data),
    update: (id, data) => api.put(`/tracking/${id}`, data),
    delete: (id) => api.delete(`/tracking/${id}`),
    getStats: () => api.get('/tracking/stats'),
    exportCSV: () => api.get('/tracking/export/csv', { responseType: 'blob' })
};

// Shipments API
export const shipmentsAPI = {
    getAll: (params) => api.get('/shipments', { params }),
    getById: (id) => api.get(`/shipments/${id}`),
    create: (data) => api.post('/shipments', data),
    update: (id, data) => api.put(`/shipments/${id}`, data),
    delete: (id) => api.delete(`/shipments/${id}`),
    getStats: () => api.get('/shipments/stats'),
    exportCSV: () => api.get('/shipments/export/csv', { responseType: 'blob' })
};

// Orders Data API
export const ordersDataAPI = {
    getAll: (params) => api.get('/orders-data', { params }),
    getById: (id) => api.get(`/orders-data/${id}`),
    create: (data) => api.post('/orders-data', data),
    update: (id, data) => api.put(`/orders-data/${id}`, data),
    delete: (id) => api.delete(`/orders-data/${id}`),
    getStats: () => api.get('/orders-data/stats'),
    exportCSV: () => api.get('/orders-data/export/csv', { responseType: 'blob' })
};

// Helper function to download CSV
export const downloadCSV = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
};

export default { trackingAPI, shipmentsAPI, ordersDataAPI, downloadCSV };
