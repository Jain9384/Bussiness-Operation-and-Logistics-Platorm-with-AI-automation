import axios from 'axios';

// Get base URL from environment variable or default to relative path
const api = axios.create({
    baseURL: '/api',
});

// ✅ ALWAYS attach token at request time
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

// ─── Mandatory NO-DATA response (spec §6 — exact format, NEVER deviate) ────────
const buildFallbackResponse = (query, sessionId) => ({
    id: null,
    session_id: sessionId || null,
    query,
    response: [
        'Answer:',
        'Data not available in system.',
        '',
        'Insight:',
        'No records found in database.',
        '',
        'Action:',
        'Insert or sync system data.',
        '',
        'Confidence: NONE'
    ].join('\n'),
    intent: 'system_overview',
    created_at: new Date().toISOString(),
    metadata: { engine: 'fallback', mode: 'offline', persisted: false }
});

const aiAssistantService = {
    // ─── Session Management — never throw, always return [] ──────────────────
    getSessions: async () => {
        try {
            const response = await api.get('/chat/sessions', { timeout: 10000 });
            return Array.isArray(response.data) ? response.data : [];
        } catch (error) {
            console.error('Error fetching chat sessions:', error?.message || error);
            return []; // ✅ NEVER crash sidebar
        }
    },

    getSessionMessages: async (sessionId) => {
        try {
            const response = await api.get(`/chat/${sessionId}`, { timeout: 10000 });
            return Array.isArray(response.data) ? response.data : [];
        } catch (error) {
            console.error(`Error fetching messages for session ${sessionId}:`, error?.message || error);
            return []; // ✅ NEVER crash chat pane
        }
    },

    // ─── Messaging — NEVER throw; return a fallback response if AI fails ─────
    sendMessage: async (messageData) => {
        try {
            const response = await api.post('/chat', messageData, {
                timeout: 30000 // ✅ 30s — Gemini 2.0 Flash can take up to 20s under load
            });
            // Validate response shape
            if (response.data && (response.data.response || response.data.answer)) {
                return response.data;
            }
            // Backend returned unexpected shape — degrade gracefully
            console.warn('[aiAssistantService] Unexpected AI response shape:', response.data);
            return buildFallbackResponse(messageData.query, messageData.session_id);
        } catch (error) {
            console.error('Error sending message to AI:', error?.message || error);
            // ✅ NEVER throw — return structured fallback so UI always shows a reply
            return buildFallbackResponse(messageData.query, messageData.session_id);
        }
    },

    updateMessage: async (messageId, query) => {
        try {
            const response = await api.put(`/chat/${messageId}`, { query }, { timeout: 30000 });
            return response.data;
        } catch (error) {
            console.error('Error updating message:', error?.message || error);
            throw error;
        }
    },

    deleteMessage: async (messageId) => {
        try {
            const response = await api.delete(`/chat/${messageId}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting message:', error?.message || error);
            throw error;
        }
    },

    deleteSession: async (sessionId) => {
        try {
            const response = await api.delete(`/chat/sessions/${sessionId}`);
            return response.data;
        } catch (error) {
            console.error(`Error deleting session ${sessionId}:`, error?.message || error);
            throw error;
        }
    },

    // ─── AI Action: Fetch live inventory for order creation UI ────────────────
    getInventoryProducts: async () => {
        try {
            const response = await api.get('/ai/inventory-products', { timeout: 10000 });
            return Array.isArray(response.data?.data) ? response.data.data : [];
        } catch (error) {
            console.error('[AI Order] Failed to fetch inventory products:', error?.message);
            return [];
        }
    },

    // ─── AI Action: Create an order directly from the AI Assistant ───────────
    createOrderViaAI: async ({ customer_name, customer_email, customer_phone, delivery_location, items }) => {
        try {
            const response = await api.post('/ai/create-order', {
                customer_name,
                customer_email,
                customer_phone,
                delivery_location,
                items,
                created_by: 'AI_ASSISTANT'
            }, { timeout: 30000 });

            if (response.data?.success) {
                return { success: true, data: response.data.data };
            }
            return { success: false, message: response.data?.message || 'Order creation failed' };
        } catch (error) {
            const msg = error.response?.data?.message || error?.message || 'Order creation failed';
            console.error('[AI Order] createOrderViaAI failed:', msg);
            return { success: false, message: msg };
        }
    }
};

export default aiAssistantService;
