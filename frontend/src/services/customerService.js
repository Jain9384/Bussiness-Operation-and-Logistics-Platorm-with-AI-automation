import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

export const customerService = {
    /**
     * Get all customers
     */
    getCustomers: async () => {
        const response = await axios.get(`${API_URL}/customers`);
        return response.data;
    },

    /**
     * Get customer by ID
     */
    getCustomerById: async (id) => {
        const response = await axios.get(`${API_URL}/customers/${id}`);
        return response.data;
    },

    /**
     * Create new customer
     */
    createCustomer: async (customerData) => {
        const response = await axios.post(`${API_URL}/customers`, customerData);
        return response.data;
    }
};
