import React from 'react';
import { Plus, MessageSquare, Trash2 } from 'lucide-react';

const ChatSidebar = ({ sessions, currentSessionId, onSelectSession, onNewChat, onDeleteSession }) => {
    // Group sessions by date
    const groupedSessions = sessions.reduce((groups, session) => {
        const date = new Date(session.last_message_at || session.created_at).toLocaleDateString();
        if (!groups[date]) {
            groups[date] = [];
        }
        groups[date].push(session);
        return groups;
    }, {});

    return (
        <div className="w-full h-full bg-[#121212] flex flex-col overflow-hidden border-r border-white/[0.05]">
            {/* New Chat Button */}
            <div className="p-4 pb-2">
                <button
                    onClick={onNewChat}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 text-blue-400 hover:from-blue-500/30 hover:to-purple-500/30 hover:text-blue-300 transition-all text-sm font-medium"
                >
                    <Plus size={16} />
                    New Chat
                </button>
            </div>

            <div className="px-6 pb-2">
                <h3 className="text-[10px] font-bold text-[#444] uppercase tracking-[0.2em]">History</h3>
            </div>

            {/* Session List */}
            <div className="flex-1 overflow-y-auto p-4 pt-2 space-y-1 custom-scrollbar">
                {sessions.length === 0 ? (
                    <div className="text-center text-[#333] text-xs mt-10">
                        No recent activity
                    </div>
                ) : (
                    sessions.map((session) => (
                        <div
                            key={session.session_id}
                            className={`group flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all ${currentSessionId === session.session_id
                                ? 'bg-[#1A1A1A]'
                                : 'hover:bg-white/[0.02]'
                                }`}
                            onClick={() => onSelectSession(session.session_id)}
                        >
                            <div className="mt-0.5 shrink-0">
                                <MessageSquare size={14} className={currentSessionId === session.session_id ? 'text-[#888]' : 'text-[#444]'} />
                            </div>
                            <div className="flex-1 min-w-0 flex flex-col">
                                <span className={`text-[13px] font-medium truncate ${currentSessionId === session.session_id ? 'text-white' : 'text-[#888]'}`}>
                                    {session.preview || 'New Conversation...'}
                                </span>
                                <span className="text-[10px] text-[#444] font-medium mt-0.5">
                                    {new Date(session.last_message_at || session.created_at).toLocaleDateString()}
                                </span>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteSession(session.session_id);
                                }}
                                className="opacity-0 group-hover:opacity-100 text-[#444] hover:text-red-400 p-1 transition-all"
                            >
                                <Trash2 size={12} />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ChatSidebar;
