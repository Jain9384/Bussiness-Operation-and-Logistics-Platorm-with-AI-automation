import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

const chatAPI = axios.create({
    baseURL: `${API_BASE_URL}/chat`,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add auth token to requests
chatAPI.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const chatService = {
    // Get all chat sessions
    getSessions: async () => {
        const response = await chatAPI.get('/sessions');
        return response.data;
    },

    // Get messages for a specific session
    getSessionMessages: async (sessionId) => {
        const response = await chatAPI.get(`/${sessionId}`);
        return response.data;
    },

    // Save a new message
    saveMessage: async (sessionId, query, response, intent, language) => {
        const payload = {
            session_id: sessionId,
            query,
            response,
            intent,
            language
        };
        const res = await chatAPI.post('/', payload);
        return res.data;
    },

    // Edit a message and reprocess
    updateMessage: async (messageId, newQuery) => {
        const response = await chatAPI.put(`/${messageId}`, { query: newQuery });
        return response.data;
    },

    // Delete a message
    deleteMessage: async (messageId) => {
        await chatAPI.delete(`/${messageId}`);
    }
};
