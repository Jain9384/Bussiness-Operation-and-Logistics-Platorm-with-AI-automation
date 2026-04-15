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

const productRiskService = {
    /**
     * Get all products with risk assessments
     * @param {Object} filters - Filter options
     * @returns {Promise} API response with products and risk data
     */
    getAllProductRisks: async (filters = {}) => {
        try {
            const params = new URLSearchParams();

            if (filters.risk_level) params.append('risk_level', filters.risk_level);
            if (filters.category) params.append('category', filters.category);
            if (filters.min_score) params.append('min_score', filters.min_score);
            if (filters.max_score) params.append('max_score', filters.max_score);
            if (filters.sort) params.append('sort', filters.sort);
            if (filters.order) params.append('order', filters.order);
            if (filters.page) params.append('page', filters.page);
            if (filters.limit) params.append('limit', filters.limit);

            const response = await api.get(`/products/risk-assessment?${params.toString()}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching product risks:', error);
            throw error;
        }
    },

    /**
     * Get risk summary statistics
     * @returns {Promise} Summary data
     */
    getRiskSummary: async () => {
        try {
            const response = await api.get('/products/risk-summary');
            return response.data;
        } catch (error) {
            console.error('Error fetching risk summary:', error);
            throw error;
        }
    },

    /**
     * Get detailed risk assessment for a specific product
     * @param {number} productId - Product ID
     * @returns {Promise} Detailed risk assessment
     */
    getProductRiskDetails: async (productId) => {
        try {
            const response = await api.get(`/products/${productId}/risk-details`);
            return response.data;
        } catch (error) {
            console.error(`Error fetching risk details for product ${productId}:`, error);
            throw error;
        }
    },

    /**
     * Get historical risk trends for a product
     * @param {number} productId - Product ID
     * @param {number} days - Number of days of history
     * @returns {Promise} Historical risk data
     */
    getProductRiskHistory: async (productId, days = 30) => {
        try {
            const response = await api.get(`/products/${productId}/risk-history?days=${days}`);
            return response.data;
        } catch (error) {
            console.error(`Error fetching risk history for product ${productId}:`, error);
            throw error;
        }
    },

    /**
     * Trigger immediate risk assessment for a product
     * @param {number} productId - Product ID
     * @returns {Promise} Updated risk assessment
     */
    assessProductRisk: async (productId) => {
        try {
            const response = await api.post(`/products/${productId}/assess-risk`);
            return response.data;
        } catch (error) {
            console.error(`Error assessing risk for product ${productId}:`, error);
            throw error;
        }
    },

    /**
     * Trigger bulk risk assessment for all products
     * @returns {Promise} Job status
     */
    assessAllProducts: async () => {
        try {
            const response = await api.post('/products/assess-all');
            return response.data;
        } catch (error) {
            console.error('Error starting bulk assessment:', error);
            throw error;
        }
    },

    /**
     * Acknowledge risk for a product
     * @param {number} productId - Product ID
     * @param {string} notes - Acknowledgment notes
     * @returns {Promise} Updated assessment
     */
    acknowledgeRisk: async (productId, notes = '') => {
        try {
            const response = await api.put(`/products/${productId}/acknowledge-risk`, { notes });
            return response.data;
        } catch (error) {
            console.error(`Error acknowledging risk for product ${productId}:`, error);
            throw error;
        }
    },

    /**
     * Execute a specific recommendation
     * @param {number} productId - Product ID
     * @param {number} recommendationIndex - Index of recommendation to execute
     * @returns {Promise} Execution result
     */
    executeRecommendation: async (productId, recommendationIndex) => {
        try {
            const response = await api.post(`/products/${productId}/execute-recommendation`, {
                recommendation_index: recommendationIndex
            });
            return response.data;
        } catch (error) {
            console.error(`Error executing recommendation for product ${productId}:`, error);
            throw error;
        }
    },

    /**
     * Get risk color based on level
     * @param {string} riskLevel - Risk level (critical, high, medium, low)
     * @returns {string} Color code
     */
    getRiskColor: (riskLevel) => {
        const colors = {
            critical: '#EF4444', // Red
            high: '#3B82F6',     // Orange
            medium: '#3B82F6',   // Yellow
            low: '#22C55E'       // Green
        };
        return colors[riskLevel] || '#6B7280'; // Gray fallback
    },

    /**
     * Get risk emoji based on level
     * @param {string} riskLevel - Risk level
     * @returns {string} Emoji
     */
    getRiskEmoji: (riskLevel) => {
        const emojis = {
            critical: '🔴',
            high: '🟠',
            medium: '🟡',
            low: '🟢'
        };
        return emojis[riskLevel] || '⚪';
    },

    /**
     * Format risk score for display
     * @param {number} score - Risk score (0-10)
     * @returns {string} Formatted score
     */
    formatRiskScore: (score) => {
        return parseFloat(score).toFixed(1);
    }
};

export default productRiskService;
