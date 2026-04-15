import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

const api = axios.create({
    baseURL: API_URL,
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
    (error) => Promise.reject(error)
);

export const orderService = {
    /**
     * Get all orders with optional filters
     */
    getOrders: async (filters = {}) => {
        const params = new URLSearchParams({ ...filters, _t: Date.now() });
        const response = await api.get(`/orders?${params.toString()}`);
        return response.data;
    },

    /**
     * Get order by ID with full risk assessment and items
     */
    getOrderById: async (id) => {
        const response = await api.get(`/orders/${id}`);
        return response.data;
    },

    /**
     * Get order statistics for dashboard
     */
    getOrderStats: async () => {
        const response = await api.get(`/orders/stats?_t=${Date.now()}`);
        return response.data;
    },

    /**
     * Create new order with items (Autonomous JSON payload)
     */
    createOrder: async (orderData) => {
        const response = await api.post(`/orders/create`, orderData);
        return response.data;
    },

    /**
     * Send email verification code
     */
    sendVerification: async (email) => {
        const response = await api.post(`/orders/send-verification`, { email });
        return response.data;
    },

    /**
     * Update order status
     */
    updateOrderStatus: async (id, status, notes) => {
        const response = await api.put(`/orders/${id}/status`, { status, notes });
        return response.data;
    },

    /**
     * Assign driver to order manually
     */
    assignDriver: async (orderId, employeeId) => {
        const response = await api.put(`/orders/${orderId}/assign`, { employee_id: employeeId });
        return response.data;
    },

    getOrderTimeline: async (orderId) => {
        const response = await api.get(`/orders/${orderId}/timeline`);
        return response.data;
    },

    /**
     * Delete an order
     */
    deleteOrder: async (orderId) => {
        const response = await api.delete(`/orders/${orderId}`);
        return response.data;
    }
};
