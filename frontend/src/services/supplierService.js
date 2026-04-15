import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

// Create an instance for common settings
const api = axios.create({
    baseURL: API_URL
});

// Use interceptor for token (matching established pattern)
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const supplierService = {
    getSummary: async () => {
        const response = await api.get('/suppliers/summary');
        return response.data;
    },
    getPurchaseOrders: async () => {
        const response = await api.get('/suppliers/purchase-orders');
        return response.data;
    },
    getInventoryRequests: async () => {
        const response = await api.get('/suppliers/inventory-requests');
        return response.data;
    },
    getPayments: async () => {
        const response = await api.get('/suppliers/payments');
        return response.data;
    },
    getPerformance: async () => {
        const response = await api.get('/suppliers/performance');
        return response.data;
    },
    updatePOStatus: async (id, status) => {
        const response = await api.put(`/suppliers/purchase-orders/${id}/status`, { status });
        return response.data;
    },
    acceptPO: async (id) => {
        const response = await api.post(`/suppliers/purchase-orders/${id}/accept`);
        return response.data;
    },
    rejectPO: async (id) => {
        const response = await api.post(`/suppliers/purchase-orders/${id}/reject`);
        return response.data;
    }
};
