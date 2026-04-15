import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

/**
 * Session Service
 * Handles user session tracking and analytics
 */

const sessionService = {
    /**
     * Get all active sessions
     * @returns {Promise} Active sessions data
     */
    getActiveSessions: async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/sessions/active`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching active sessions:', error);
            throw error;
        }
    },

    /**
     * Get session analytics
     * @param {number} days - Number of days to analyze
     * @returns {Promise} Analytics data
     */
    getSessionAnalytics: async (days = 7) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/sessions/analytics?days=${days}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching session analytics:', error);
            throw error;
        }
    },

    /**
     * Get session history
     * @param {number} page - Page number
     * @param {number} limit - Items per page
     * @returns {Promise} Session history data
     */
    getSessionHistory: async (page = 1, limit = 20) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/sessions/history?page=${page}&limit=${limit}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching session history:', error);
            throw error;
        }
    },

    /**
     * Close current session (logout)
     * @param {string} sessionId - Session ID to close
     * @returns {Promise} Response data
     */
    closeSession: async (sessionId) => {
        try {
            const response = await axios.post(`${API_URL}/sessions/logout`, {
                session_id: sessionId
            });
            return response.data;
        } catch (error) {
            console.error('Error closing session:', error);
            throw error;
        }
    }
};

export default sessionService;
