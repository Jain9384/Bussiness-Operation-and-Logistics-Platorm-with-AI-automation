import axios from 'axios';

const API_URL = 'http://localhost:5002/api';

const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export const predictionService = {
    /**
     * Get sales forecast for the next N days
     * @param {number} days 
     */
    getSalesForecast: async (days = 7) => {
        try {
            const response = await axios.get(`${API_URL}/predictions/sales-forecast`, {
                params: { days },
                headers: getAuthHeader()
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching sales forecast:', error);
            throw error;
        }
    },

    /**
     * Get product-specific demand forecast
     * @param {number} productId 
     * @param {number} days 
     */
    getProductDemand: async (productId, days = 7) => {
        try {
            const response = await axios.get(`${API_URL}/predictions/product-demand/${productId}`, {
                params: { days },
                headers: getAuthHeader()
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching product demand:', error);
            throw error;
        }
    },

    /**
     * Get high-demand products prediction
     * @param {number} threshold 
     */
    getHighDemandProducts: async (threshold = 0.7) => {
        try {
            const response = await axios.get(`${API_URL}/predictions/high-demand`, {
                params: { threshold },
                headers: getAuthHeader()
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching high demand products:', error);
            throw error;
        }
    },

    /**
     * Get reorder recommendations
     */
    getReorderRecommendations: async () => {
        try {
            const response = await axios.get(`${API_URL}/predictions/reorder-recommendations`, {
                headers: getAuthHeader()
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching reorder recommendations:', error);
            throw error;
        }
    },

    /**
     * Get AI insights and summary
     */
    getInsights: async () => {
        try {
            const response = await axios.get(`${API_URL}/predictions/insights`, {
                headers: getAuthHeader()
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching prediction insights:', error);
            throw error;
        }
    },

    /**
     * Get model accuracy metrics
     */
    getAccuracyMetrics: async () => {
        try {
            const response = await axios.get(`${API_URL}/predictions/accuracy`, {
                headers: getAuthHeader()
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching accuracy metrics:', error);
            throw error;
        }
    },

    /**
     * Submit feedback for a prediction
     * @param {Object} feedbackData 
     */
    submitFeedback: async (feedbackData) => {
        try {
            const response = await axios.post(`${API_URL}/predictions/feedback`, feedbackData, {
                headers: getAuthHeader()
            });
            return response.data;
        } catch (error) {
            console.error('Error submitting feedback:', error);
            throw error;
        }
    }
};
