// const enterpriseCopilot = require('../services/enterpriseCopilot');
// const ChatHistory = require('../models/ChatHistory');
// const { v4: uuidv4 } = require('uuid');

// /**
//  * Chat Controller v4 — Enterprise ERP AI Engine
//  * 
//  * Manages conversation persistence, session management, and AI query processing.
//  * Now stores real detected intent and enriches response metadata.
//  */

// // Get all sessions for a user
// exports.getSessions = async (req, res) => {
//     try {
//         const userId = req.user.id;

//         const sessions = await ChatHistory.findAll({
//             where: { user_id: userId },
//             attributes: [
//                 'session_id',
//                 [ChatHistory.sequelize.fn('MIN', ChatHistory.sequelize.col('created_at')), 'first_message_at'],
//                 [ChatHistory.sequelize.fn('MAX', ChatHistory.sequelize.col('created_at')), 'last_message_at'],
//                 [ChatHistory.sequelize.fn('COUNT', ChatHistory.sequelize.col('id')), 'message_count']
//             ],
//             group: ['session_id'],
//             order: [[ChatHistory.sequelize.fn('MAX', ChatHistory.sequelize.col('created_at')), 'DESC']],
//             raw: true
//         });

//         // Get first query for each session as preview
//         const sessionsWithPreview = await Promise.all(sessions.map(async (session) => {
//             const firstMessage = await ChatHistory.findOne({
//                 where: {
//                     user_id: userId,
//                     session_id: session.session_id
//                 },
//                 order: [['created_at', 'ASC']],
//                 attributes: ['query'],
//                 raw: true
//             });

//             return {
//                 ...session,
//                 preview: firstMessage ? firstMessage.query.substring(0, 50) + '...' : 'New Chat'
//             };
//         }));

//         res.json(sessionsWithPreview);
//     } catch (error) {
//         console.error('Error fetching sessions:', error);
//         res.status(500).json({ error: 'Failed to fetch chat sessions' });
//     }
// };

// // Get messages for a specific session
// exports.getSessionMessages = async (req, res) => {
//     try {
//         const userId = req.user.id;
//         const { sessionId } = req.params;

//         const messages = await ChatHistory.findAll({
//             where: {
//                 user_id: userId,
//                 session_id: sessionId
//             },
//             order: [['created_at', 'ASC']],
//             attributes: ['id', 'query', 'response', 'intent', 'language', 'is_edited', 'created_at']
//         });

//         res.json(messages);
//     } catch (error) {
//         console.error('Error fetching session messages:', error);
//         res.status(500).json({ error: 'Failed to fetch messages' });
//     }
// };

// // Save a new message and process with AI
// exports.saveMessage = async (req, res) => {
//     try {
//         const userId = req.user.id;
//         const { session_id, query, language } = req.body;

//         if (!query) {
//             return res.status(400).json({ error: 'Query is required' });
//         }

//         const sessionId = session_id || uuidv4();

//         // ─── STEP 1: Detect intent BEFORE processing ───────────
//         const intentDetected = enterpriseCopilot.detectIntent(query);

//         // ─── STEP 2: Execute Enterprise Copilot Pipeline ────────
//         let aiResponse;
//         try {
//             aiResponse = await enterpriseCopilot.processQuery(query, {
//                 userId: userId,
//                 sessionId: sessionId,
//                 includeHistory: true
//             });
//         } catch (copilotError) {
//             console.error("AI ERROR (Fallback Triggered):", copilotError);
//             const Order = require('../models/Order');
//             const Inventory = require('../models/Inventory');
//             try {
//                 const orders = await Order.findAll();
//                 const inventory = await Inventory.findAll();
//                 if (orders.length > 0) {
//                     aiResponse = `Answer:\nTotal Orders: ${orders.length} | Inventory Items: ${inventory.length}\n\nInsight:\nData fetched from DB. AI Engine temporarily unavailable.\n\nAction:\nUse explicit module filters for deeper insights.\n\nConfidence: HIGH`;
//                 } else {
//                     aiResponse = `Answer:\nNo data available\n\nInsight:\nDatabase empty\n\nAction:\nInsert data\n\nConfidence: NONE`;
//                 }
//             } catch (fallbackError) {
//                 aiResponse = `Answer:\nSystem error\n\nInsight:\nBoth AI and DB fallback failed.\n\nAction:\nContact administrator.\n\nConfidence: NONE`;
//             }
//         }

//         const responseText = aiResponse || 'Data not available in system.';

//         // ─── STEP 3: Persist to chat history ────────────────────
//         const message = await ChatHistory.create({
//             user_id: userId,
//             session_id: sessionId,
//             query,
//             response: responseText,
//             intent: intentDetected,
//             language: language || 'en',
//             is_edited: false
//         });

//         // ─── STEP 4: Return enriched response ───────────────────
//         res.status(201).json({
//             id: message.id,
//             session_id: sessionId,
//             query: message.query,
//             response: message.response,
//             intent: intentDetected,
//             created_at: message.created_at,
//             metadata: {
//                 engine: 'enterprise_copilot_v4',
//                 mode: 'strict',
//                 intent: intentDetected
//             }
//         });
//     } catch (error) {
//         console.error('Error saving message:', error);
//         res.status(500).json({ error: 'Failed to save message' });
//     }
// };

// // Edit a message and reprocess with AI
// exports.updateMessage = async (req, res) => {
//     try {
//         const userId = req.user.id;
//         const { id } = req.params;
//         const { query } = req.body;

//         if (!query) {
//             return res.status(400).json({ error: 'Query is required' });
//         }

//         const message = await ChatHistory.findOne({
//             where: { id, user_id: userId }
//         });

//         if (!message) {
//             return res.status(404).json({ error: 'Message not found' });
//         }

//         // Detect new intent
//         const intentDetected = enterpriseCopilot.detectIntent(query);

//         // Reprocess with Enterprise Copilot
//         let aiResponse;
//         try {
//             aiResponse = await enterpriseCopilot.processQuery(query, {
//                 userId: userId,
//                 sessionId: message.session_id
//             });
//         } catch (copilotError) {
//             console.error("AI ERROR (Fallback Triggered):", copilotError);
//             const Order = require('../models/Order');
//             const Inventory = require('../models/Inventory');
//             try {
//                 const orders = await Order.findAll();
//                 const inventory = await Inventory.findAll();
//                 if (orders.length > 0) {
//                     aiResponse = `Answer:\nTotal Orders: ${orders.length} | Inventory Items: ${inventory.length}\n\nInsight:\nData fetched from DB. AI Engine temporarily unavailable.\n\nAction:\nUse explicit module filters for deeper insights.\n\nConfidence: HIGH`;
//                 } else {
//                     aiResponse = `Answer:\nNo data available\n\nInsight:\nDatabase empty\n\nAction:\nInsert data\n\nConfidence: NONE`;
//                 }
//             } catch (fallbackError) {
//                 aiResponse = `Answer:\nSystem error\n\nInsight:\nBoth AI and DB fallback failed.\n\nAction:\nContact administrator.\n\nConfidence: NONE`;
//             }
//         }

//         // Update the message
//         await message.update({
//             query,
//             response: aiResponse || 'Data not available in system.',
//             intent: intentDetected,
//             is_edited: true
//         });

//         res.json({
//             id: message.id,
//             query: message.query,
//             response: message.response,
//             intent: intentDetected,
//             is_edited: message.is_edited,
//             updated_at: message.updated_at,
//             metadata: {
//                 engine: 'enterprise_copilot_v4',
//                 mode: 'strict',
//                 intent: intentDetected
//             }
//         });
//     } catch (error) {
//         console.error('Error updating message:', error);
//         res.status(500).json({ error: 'Failed to update message' });
//     }
// };

// // Delete a message
// exports.deleteMessage = async (req, res) => {
//     try {
//         const userId = req.user.id;
//         const { id } = req.params;

//         const result = await ChatHistory.destroy({
//             where: { id, user_id: userId }
//         });

//         if (result === 0) {
//             return res.status(404).json({ error: 'Message not found' });
//         }

//         res.json({ message: 'Message deleted successfully' });
//     } catch (error) {
//         console.error('Error deleting message:', error);
//         res.status(500).json({ error: 'Failed to delete message' });
//     }
// };

// // Delete an entire session
// exports.deleteSession = async (req, res) => {
//     try {
//         const userId = req.user.id;
//         const { sessionId } = req.params;

//         const result = await ChatHistory.destroy({
//             where: { session_id: sessionId, user_id: userId }
//         });

//         if (result === 0) {
//             return res.status(404).json({ error: 'Session not found or already deleted' });
//         }

//         res.json({ message: 'Session deleted successfully' });
//     } catch (error) {
//         console.error('Error deleting session:', error);
//         res.status(500).json({ error: `Failed to delete session: ${error.message}` });
//     }
// };

// /**
//  * Signal RAG/AI Context Refresh
//  * Ensures the AI assistant is aware of new orders or significant system changes.
//  */
// exports.refreshContext = async () => {
//     try {
//         console.log('[AGI Sync] RAG context refresh signaled.');
//         // In current stateless architecture, this is a placeholder.
//         // If enterpriseCopilot implements caching, call it here.
//         return true;
//     } catch (error) {
//         console.error('RAG refresh error:', error);
//         return false;
//     }
// };




















































const enterpriseCopilot = require('../services/enterpriseCopilot');
const ChatHistory = require('../models/ChatHistory');
const { v4: uuidv4 } = require('uuid');
const { sequelize } = require('../config/database'); // ✅ Required for fn(), col() in getSessions

/**
 * Chat Controller v4.1 — Enterprise ERP AI Engine
 *
 * Manages conversation persistence, session management, and AI query processing.
 * Stores real detected intent and enriches response metadata.
 * NEVER surfaces raw error messages to the frontend.
 */

// ─── Safe response helper: always produces a valid structured string ───────────
function safeResponse(rawResponse) {
    if (typeof rawResponse === 'string' && rawResponse.trim().length > 0) {
        return rawResponse;
    }
    return 'Answer:\nData not available in system.\n\nInsight:\nThe requested module returned no data.\n\nAction:\nVerify your query or check that the relevant data has been synced.\n\nConfidence: NONE';
}

// ─── Get all sessions for a user ───────────────────────────────────────────────
exports.getSessions = async (req, res) => {
    try {
        const userId = req.user.id || req.user.uid;

        const sessions = await ChatHistory.findAll({
            where: { user_id: userId },
            attributes: [
                'session_id',
                // Use literal for created_at since timestamps: false might affect it
                [sequelize.fn('MIN', sequelize.col('created_at')), 'first_message_at'],
                [sequelize.fn('MAX', sequelize.col('created_at')), 'last_message_at'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'message_count']
            ],
            group: ['session_id'],
            order: [[sequelize.fn('MAX', sequelize.col('created_at')), 'DESC']],
            raw: true
        });

        const sessionsWithPreview = await Promise.all(sessions.map(async (session) => {
            try {
                const firstMessage = await ChatHistory.findOne({
                    where: { user_id: userId, session_id: session.session_id },
                    order: [['created_at', 'ASC']],
                    attributes: ['query', 'user_message'],
                    raw: true
                });
                const previewText = firstMessage ? (firstMessage.query || firstMessage.user_message || 'New Chat') : 'New Chat';
                return {
                    ...session,
                    preview: previewText.length > 50 ? previewText.substring(0, 50) + '...' : previewText
                };
            } catch {
                return { ...session, preview: 'New Chat' };
            }
        }));

        res.json(sessionsWithPreview || []);
    } catch (error) {
        console.error('CHAT ERROR (getSessions):', error);
        // 🔥 NEVER FAIL UI
        res.json([]);
    }
};

// ─── Get messages for a specific session ───────────────────────────────────────
exports.getSessionMessages = async (req, res) => {
    try {
        const userId = req.user.id || req.user.uid;
        const { sessionId } = req.params;

        const messages = await ChatHistory.findAll({
            where: { user_id: userId, session_id: sessionId },
            order: [['created_at', 'ASC']],
            attributes: ['id', 'query', 'response', 'user_message', 'ai_response', 'intent', 'language', 'is_edited', 'created_at']
        });

        res.json(messages);
    } catch (error) {
        console.error('CHAT ERROR (getSessionMessages):', error);
        res.json([]); // 🔥 NEVER FAIL UI
    }
};

// ─── Save a new message and process with AI ────────────────────────────────────
exports.saveMessage = async (req, res) => {
    try {
        const userId = req.user.id || req.user.uid; // ✅ Support both JWT strategies
        const { session_id, query, language } = req.body;

        if (!query || query.trim().length === 0) {
            return res.status(400).json({ error: 'Query is required' });
        }

        const sessionId = session_id || uuidv4();

        // ─── STEP 1: Detect intent BEFORE processing ──────────────────────────
        let intentDetected = 'system_overview';
        try {
            intentDetected = enterpriseCopilot.detectIntent(query);
        } catch (intentErr) {
            console.error('Intent detection error:', intentErr.message);
            // Non-fatal: continue with default intent
        }

        // ─── STEP 2: Execute Enterprise Copilot Pipeline ──────────────────────
        let responseText;
        try {
            const aiResponse = await enterpriseCopilot.processQuery(query, {
                userId,
                sessionId,
                language,
                includeHistory: true
            });
            responseText = safeResponse(aiResponse);
        } catch (aiError) {
            // This should never fire since processQuery has its own top-level guard,
            // but we catch here as a final safety net.
            console.error('AI pipeline error in controller:', aiError.message);
            responseText = safeResponse(null);
        }

        // ─── STEP 3: Persist to chat history ──────────────────────────────────
        let message;
        try {
            message = await ChatHistory.create({
                user_id: userId,
                session_id: sessionId,
                query,
                user_message: query,
                response: responseText,
                ai_response: responseText,
                intent: intentDetected,
                language: language || 'en',
                is_edited: false,
                created_at: new Date()
            });
        } catch (dbError) {
            console.error('Chat history save error:', dbError.message);
            // Still return the AI response even if DB persistence fails
            return res.status(201).json({
                id: null,
                session_id: sessionId,
                query,
                response: responseText,
                intent: intentDetected,
                created_at: new Date().toISOString(),
                metadata: {
                    engine: 'enterprise_copilot_v4',
                    mode: 'strict',
                    intent: intentDetected,
                    persisted: false
                }
            });
        }

        // ─── STEP 4: Return enriched response ─────────────────────────────────
        res.status(201).json({
            id: message.id,
            session_id: sessionId,
            query: message.query,
            response: message.response,
            intent: intentDetected,
            created_at: message.created_at,
            metadata: {
                engine: 'enterprise_copilot_v4',
                mode: 'strict',
                intent: intentDetected,
                persisted: true
            }
        });
    } catch (error) {
        console.error('Unhandled error in saveMessage:', error);
        // Last-resort: never show a blank or crash response
        res.status(500).json({
            error: 'Failed to save message',
            fallback_response: safeResponse(null)
        });
    }
};

// ─── Edit a message and reprocess with AI ─────────────────────────────────────
exports.updateMessage = async (req, res) => {
    try {
        const userId = req.user.id || req.user.uid; // ✅ Support both JWT strategies
        const { id } = req.params;
        const { query } = req.body;

        if (!query || query.trim().length === 0) {
            return res.status(400).json({ error: 'Query is required' });
        }

        const message = await ChatHistory.findOne({ where: { id, user_id: userId } });
        if (!message) {
            return res.status(404).json({ error: 'Message not found' });
        }

        let intentDetected = 'system_overview';
        try {
            intentDetected = enterpriseCopilot.detectIntent(query);
        } catch (intentErr) {
            console.error('Intent detection error:', intentErr.message);
        }

        let responseText;
        try {
            const aiResponse = await enterpriseCopilot.processQuery(query, {
                userId,
                sessionId: message.session_id,
                language: message.language
            });
            responseText = safeResponse(aiResponse);
        } catch (aiError) {
            console.error('AI pipeline error on update:', aiError.message);
            responseText = safeResponse(null);
        }

        await message.update({
            query,
            response: responseText,
            intent: intentDetected,
            is_edited: true
        });

        res.json({
            id: message.id,
            query: message.query,
            response: message.response,
            intent: intentDetected,
            is_edited: message.is_edited,
            updated_at: message.updated_at,
            metadata: {
                engine: 'enterprise_copilot_v4',
                mode: 'strict',
                intent: intentDetected
            }
        });
    } catch (error) {
        console.error('Error updating message:', error);
        res.status(500).json({ error: 'Failed to update message' });
    }
};

// ─── Delete a message ──────────────────────────────────────────────────────────
exports.deleteMessage = async (req, res) => {
    try {
        const userId = req.user.id || req.user.uid; // ✅ Support both JWT strategies
        const { id } = req.params;

        const result = await ChatHistory.destroy({ where: { id, user_id: userId } });
        if (result === 0) {
            return res.status(404).json({ error: 'Message not found' });
        }

        res.json({ message: 'Message deleted successfully' });
    } catch (error) {
        console.error('Error deleting message:', error);
        res.status(500).json({ error: 'Failed to delete message' });
    }
};

// ─── Delete an entire session ──────────────────────────────────────────────────
exports.deleteSession = async (req, res) => {
    try {
        const userId = req.user.id || req.user.uid; // ✅ Support both JWT strategies
        const { sessionId } = req.params;

        const result = await ChatHistory.destroy({ where: { session_id: sessionId, user_id: userId } });
        if (result === 0) {
            return res.status(404).json({ error: 'Session not found or already deleted' });
        }

        res.json({ message: 'Session deleted successfully' });
    } catch (error) {
        console.error('Error deleting session:', error);
        res.status(500).json({ error: `Failed to delete session: ${error.message}` });
    }
};

// ─── Signal RAG/AI Context Refresh ────────────────────────────────────────────
exports.refreshContext = async () => {
    try {
        console.log('[AGI Sync] RAG context refresh signaled.');
        return true;
    } catch (error) {
        console.error('RAG refresh error:', error);
        return false;
    }
};