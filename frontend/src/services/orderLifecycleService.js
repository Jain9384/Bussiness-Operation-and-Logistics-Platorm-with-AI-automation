import axios from 'axios';

const API_URL = 'http://localhost:5002/api/orders/lifecycle';

// Helper to get auth token
const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}` } };
};

export const orderLifecycleService = {
    // Create new order
    createOrder: async (orderData) => {
        const response = await axios.post(`${API_URL}`, orderData, getAuthHeader());
        return response.data;
    },

    // Get all orders with filters
    getAllOrders: async (filters = {}) => {
        const params = new URLSearchParams();
        if (filters.status) params.append('status', filters.status);
        if (filters.customer_email) params.append('customer_email', filters.customer_email);
        if (filters.is_bulk_order !== undefined) params.append('is_bulk_order', filters.is_bulk_order);
        if (filters.from_date) params.append('from_date', filters.from_date);
        if (filters.to_date) params.append('to_date', filters.to_date);
        if (filters.page) params.append('page', filters.page);
        if (filters.limit) params.append('limit', filters.limit);
        params.append('_t', Date.now()); // Prevent browser GET caching

        const response = await axios.get(`${API_URL}?${params.toString()}`, getAuthHeader());
        return response.data;
    },

    // Get order by ID
    getOrderById: async (id) => {
        const response = await axios.get(`${API_URL}/${id}`, getAuthHeader());
        return response.data;
    },

    // Get order status history
    getOrderHistory: async (id) => {
        const response = await axios.get(`${API_URL}/${id}/history`, getAuthHeader());
        return response.data;
    },

    // Get order statistics
    getOrderStats: async () => {
        const response = await axios.get(`${API_URL}/stats`, getAuthHeader());
        return response.data;
    },

    // Lifecycle Operations

    // Confirm order
    confirmOrder: async (id) => {
        const response = await axios.post(`${API_URL}/${id}/confirm`, {}, getAuthHeader());
        return response.data;
    },

    // Update status
    updateStatus: async (id, statusData) => {
        const response = await axios.post(`${API_URL}/${id}/status`, statusData, getAuthHeader());
        return response.data;
    },

    // Cancel order
    cancelOrder: async (id, reason) => {
        const response = await axios.post(`${API_URL}/${id}/cancel`, { reason }, getAuthHeader());
        return response.data;
    },
};
