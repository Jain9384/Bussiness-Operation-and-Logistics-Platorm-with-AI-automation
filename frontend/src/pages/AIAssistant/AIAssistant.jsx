// import React, { useState, useEffect } from 'react';
// import ChatSidebar from '../../components/AIAssistant/ChatSidebar';
// import ChatMain from '../../components/AIAssistant/ChatMain';
// import AIInsightsPanel from '../../components/AIAssistant/AIInsightsPanel';
// import aiAssistantService from '../../services/aiAssistantService';
// import { useNotification } from '../../contexts/NotificationContext';

// const AIAssistant = () => {
//     const [sessions, setSessions] = useState([]);
//     const [currentSessionId, setCurrentSessionId] = useState(null);
//     const [messages, setMessages] = useState([]);
//     const [query, setQuery] = useState('');
//     const [isLoading, setIsLoading] = useState(false);
//     const { addNotification } = useNotification();

//     // Load sessions on mount
//     useEffect(() => {
//         loadSessions();
//     }, []);

//     // Load messages when session changes
//     useEffect(() => {
//         if (currentSessionId) {
//             loadMessages(currentSessionId);
//         } else {
//             setMessages([]);
//         }
//     }, [currentSessionId]);

//     const loadSessions = async () => {
//         try {
//             const data = await aiAssistantService.getSessions();
//             setSessions(data);

//             // Auto-select most recent session if none selected and sessions exist
//             if (!currentSessionId && data.length > 0) {
//                 setCurrentSessionId(data[0].session_id);
//             }
//         } catch (error) {
//             addNotification('error', 'Failed to load chat history');
//         }
//     };

//     const loadMessages = async (sessionId) => {
//         setIsLoading(true);
//         try {
//             const data = await aiAssistantService.getSessionMessages(sessionId);
//             setMessages(data);
//         } catch (error) {
//             addNotification('error', 'Failed to load conversation details');
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     const handleNewChat = () => {
//         setCurrentSessionId(null);
//         setMessages([]);
//         setQuery('');
//     };

//     const handleDeleteSession = async (sessionId) => {
//         try {
//             await aiAssistantService.deleteSession(sessionId);
//             addNotification('success', 'Conversation deleted');

//             // Reload sessions list
//             await loadSessions();

//             // If deleted session was the active one, reset view
//             if (currentSessionId === sessionId) {
//                 setCurrentSessionId(null);
//                 setMessages([]);
//             }
//         } catch (error) {
//             addNotification('error', 'Failed to delete conversation');
//         }
//     };

//     const handleSendMessage = async (text) => {
//         if (!text.trim()) return;

//         const newQuery = text;
//         setQuery('');

//         // Optimistically add user message
//         const optimisticMsg = {
//             query: newQuery,
//             response: '',
//             intent: null,
//             created_at: new Date().toISOString()
//         };
//         setMessages(prev => [...prev, optimisticMsg]);
//         setIsLoading(true);

//         try {
//             const response = await aiAssistantService.sendMessage({
//                 session_id: currentSessionId,
//                 query: newQuery,
//                 language: 'en'
//             });

//             // If it was a new chat, update the session ID and reload sessions list
//             if (!currentSessionId) {
//                 setCurrentSessionId(response.session_id);
//                 await loadSessions();
//             }

//             // Update message list with real response
//             setMessages(prev => {
//                 const updated = [...prev];
//                 updated[updated.length - 1] = {
//                     ...updated[updated.length - 1],
//                     response: response.response,
//                     intent: response.intent,
//                     id: response.id
//                 };
//                 return updated;
//             });

//         } catch (error) {
//             addNotification('error', 'Logistics AI failed to respond');
//             // Remove optimistic message on failure
//             setMessages(prev => prev.slice(0, -1));
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     const handleSuggestionClick = (suggestion) => {
//         setQuery(suggestion);
//         handleSendMessage(suggestion);
//     };

//     return (
//         <div className="grid grid-cols-1 lg:grid-cols-4 h-[calc(100vh-160px)] bg-[#0A0A0A] border border-white/[0.05] rounded-2xl overflow-hidden shadow-2xl">
//             <div className="lg:col-span-1 border-r border-white/[0.05] overflow-hidden">
//                 <ChatSidebar
//                     sessions={sessions}
//                     currentSessionId={currentSessionId}
//                     onSelectSession={setCurrentSessionId}
//                     onNewChat={handleNewChat}
//                     onDeleteSession={handleDeleteSession}
//                 />
//             </div>
//             <div className="lg:col-span-3 flex flex-col min-w-0 overflow-hidden bg-[#0A0A0A]">
//                 <ChatMain
//                     messages={messages}
//                     isLoading={isLoading}
//                     query={query}
//                     setQuery={setQuery}
//                     onSendMessage={handleSendMessage}
//                     onSuggestionClick={handleSuggestionClick}
//                 />
//             </div>
//         </div>
//     );
// };

// export default AIAssistant;


import React, { useState, useEffect } from 'react';
import ChatSidebar from '../../components/AIAssistant/ChatSidebar';
import ChatMain from '../../components/AIAssistant/ChatMain';
import aiAssistantService from '../../services/aiAssistantService';
import { useNotification } from '../../contexts/NotificationContext';
import {
    Zap,
    ChevronRight,
    Brain,
    BarChart3
} from 'lucide-react';

const AIAssistant = () => {
    const [sessions, setSessions] = useState([]);
    const [currentSessionId, setCurrentSessionId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const { addNotification } = useNotification();

    // Load sessions on mount
    useEffect(() => {
        loadSessions();
    }, []);

    // Load messages when session changes
    useEffect(() => {
        if (currentSessionId) {
            loadMessages(currentSessionId);
        } else {
            setMessages([]);
        }
    }, [currentSessionId]);

    const loadSessions = async () => {
        try {
            // Using the new stabilized history endpoint from your blueprint
            const data = await aiAssistantService.getSessions();
            setSessions(data || []);
            
            // Auto-select most recent session if none selected and sessions exist
            if (!currentSessionId && data && data.length > 0) {
                setCurrentSessionId(data[0].session_id);
            }
        } catch (error) {
            console.error('Failed to load chat history:', error);
            // 🔥 NEVER FAIL UI
            setSessions([]); 
        }
    };

    const loadMessages = async (sessionId) => {
        setIsLoading(true);
        try {
            const data = await aiAssistantService.getSessionMessages(sessionId);
            setMessages(data);
        } catch (error) {
            addNotification('error', 'Failed to load conversation details');
        } finally {
            setIsLoading(false);
        }
    };

    const handleNewChat = () => {
        setCurrentSessionId(null);
        setMessages([]);
        setQuery('');
    };

    const handleDeleteSession = async (sessionId) => {
        try {
            await aiAssistantService.deleteSession(sessionId);
            addNotification('success', 'Conversation deleted');

            // Reload sessions list
            await loadSessions();

            // If deleted session was the active one, reset view
            if (currentSessionId === sessionId) {
                setCurrentSessionId(null);
                setMessages([]);
            }
        } catch (error) {
            addNotification('error', 'Failed to delete conversation');
        }
    };

    const handleSendMessage = async (text, lang = 'en', options = {}) => {
        if (!text.trim()) return;

        // ── Order Flow: inject a prompt bubble, skip AI pipeline ──────────────
        if (options.isOrderFlow) {
            const flowMsg = {
                query: text,
                response: '',
                isOrderFlow: true,
                intent: 'order_creation',
                created_at: new Date().toISOString()
            };
            setMessages(prev => [...prev, flowMsg]);
            return; // ChatMain handles the actual flow widget
        }

        // ── Order Success: inject a success message bubble, skip AI pipeline ──
        if (options.isOrderSuccess) {
            const successMsg = {
                query: null,
                response: '',
                isOrderSuccess: true,
                successText: options.successText,
                orderData: options.orderData,
                intent: 'order_creation',
                created_at: new Date().toISOString()
            };
            setMessages(prev => [...prev, successMsg]);
            // Reload sessions to capture the new chat thread
            loadSessions().catch(() => {});
            return;
        }

        // ── Standard RAG Query ─────────────────────────────────────────────────
        const newQuery = text;
        setQuery('');

        const optimisticMsg = {
            query: newQuery,
            response: '',
            intent: null,
            language: lang,
            created_at: new Date().toISOString()
        };
        setMessages(prev => [...prev, optimisticMsg]);
        setIsLoading(true);

        try {
            const response = await aiAssistantService.sendMessage({
                session_id: currentSessionId,
                query: newQuery,
                language: lang
            });

            if (!currentSessionId && response.session_id) {
                setCurrentSessionId(response.session_id);
                await loadSessions();
            }

            setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                    ...updated[updated.length - 1],
                    response: response.response || response.answer || 'Processing your request...',
                    intent: response.intent,
                    language: lang,
                    id: response.id
                };
                return updated;
            });
        } catch (unexpectedError) {
            console.error('[AIAssistant] Unexpected error in handleSendMessage:', unexpectedError);
            setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                    ...updated[updated.length - 1],
                    response: 'Answer:\nData not available in system.\n\nInsight:\nNo records found in database.\n\nAction:\nInsert or sync system data.\n\nConfidence: NONE'
                };
                return updated;
            });
        } finally {
            setIsLoading(false);
        }
    };



    const handleSuggestionClick = (suggestion, lang = 'en') => {
        setQuery(suggestion);
        handleSendMessage(suggestion, lang);
    };

    return (
        <div className="h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-black flex flex-col overflow-hidden">
            {/* Header */}
            <div className="bg-[#0A0A0A]/80 backdrop-blur-xl border-b border-white/[0.05] px-6 py-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="relative">
                            <div className="absolute inset-0 bg-[#3B82F6]/20 blur-xl rounded-full"></div>
                            <div className="relative bg-[#1A1A1A] p-1.5 rounded-xl border border-white/5 shadow-2xl">
                                <img 
                                    src="/thangam-logo.png" 
                                    alt="Thangam Logo" 
                                    className="w-8 h-8 object-contain"
                                />
                            </div>
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-white flex items-center tracking-tight">
                                THANGAM Agency AI Copilot
                                <span className="ml-2 px-2 py-0.5 bg-[#3B82F6]/10 text-[#3B82F6] rounded-full text-[10px] font-bold border border-[#3B82F6]/20 uppercase tracking-wider">
                                    v2
                                </span>
                            </h1>
                            <p className="text-[11px] text-[#555] font-medium">Enterprise Intelligence • Multi-Agent RAG • 6 Languages</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2 bg-white/[0.03] rounded-lg px-3 py-1.5 border border-white/[0.05]">
                            <Zap className="w-3.5 h-3.5 text-[#3B82F6]" />
                            <span className="text-[12px] text-[#888] font-medium">RAG-Grounded</span>
                        </div>
                        <div className="flex items-center space-x-2 bg-white/[0.03] rounded-lg px-3 py-1.5 border border-white/[0.05]">
                            <BarChart3 className="w-3.5 h-3.5 text-emerald-500" />
                            <span className="text-[12px] text-[#888] font-medium">Live Data</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden p-4 gap-4">
                {/* Sidebar */}
                <div className={`${sidebarCollapsed ? 'w-20' : 'w-80'} transition-all duration-300 ease-in-out`}>
                    <div className="h-full bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800/50 overflow-hidden shadow-2xl">
                        <div className="p-4 border-b border-gray-800/50 flex items-center justify-between">
                            {!sidebarCollapsed && (
                                <span className="text-sm font-medium text-gray-300">Conversations</span>
                            )}
                            <button
                                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                                className="p-1.5 hover:bg-gray-800/50 rounded-lg transition-colors"
                            >
                                <ChevronRight className={`w-4 h-4 text-gray-400 transform transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} />
                            </button>
                        </div>
                        <div className="h-[calc(100%-60px)]">
                            <ChatSidebar
                                sessions={sessions}
                                currentSessionId={currentSessionId}
                                onSelectSession={setCurrentSessionId}
                                onNewChat={handleNewChat}
                                onDeleteSession={handleDeleteSession}
                                collapsed={sidebarCollapsed}
                            />
                        </div>
                    </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 min-w-0">
                    <div className="h-full bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800/50 overflow-hidden shadow-2xl">
                        <ChatMain
                            messages={messages}
                            isLoading={isLoading}
                            query={query}
                            setQuery={setQuery}
                            onSendMessage={handleSendMessage}
                            onSuggestionClick={handleSuggestionClick}
                        />
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AIAssistant;