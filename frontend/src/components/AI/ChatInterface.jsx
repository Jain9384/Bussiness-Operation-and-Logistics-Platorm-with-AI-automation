import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    Send, Plus, ChevronLeft, ChevronRight, Globe,
    Bot, User, Edit3, Check, X, MessageSquare,
    MoreHorizontal, RefreshCw, Trash2, Search,
    Terminal, Shield, Zap, Sparkles, Command, Settings,
    Activity, Cpu, Network, ShieldCheck, Database, Clock,
    FileText, LayoutGrid, Layers, Hexagon
} from 'lucide-react';
import { aiInsightsAPI } from '../../services/enhancedDashboardService';
import { chatService } from '../../services/chatService';
import { motion, AnimatePresence } from 'framer-motion';

/* ── tiny helper ── */
function relativeTime(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return new Date(dateStr).toLocaleDateString();
}

const WELCOME = "OPERATIONAL PROTOCOL INITIATED. I AM THE CENTRAL LOGISTICS INTELLIGENCE CORE. REQUEST DATA ON INVENTORY TELEMETRY, SHIFT ALLOCATIONS, OR NEURAL RISK PREDICTIONS.";

export default function ChatInterface() {
    const [sessions, setSessions] = useState([]);
    const [activeSessionId, setActiveSessionId] = useState(null);
    const [currentSessionId, setCurrentSessionId] = useState(null);
    const [messages, setMessages] = useState([{ type: 'ai', content: WELCOME }]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedLanguage, setSelectedLanguage] = useState('en');
    const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
    const [editingMessageId, setEditingMessageId] = useState(null);
    const [editText, setEditText] = useState('');
    const [editingDbId, setEditingDbId] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const messagesEndRef = useRef(null);
    const textareaRef = useRef(null);
    const langDropdownRef = useRef(null);

    const languages = [
        { code: 'en', label: 'English', flag: '🇬🇧' },
        { code: 'hi', label: 'Hindi (हिंदी)', flag: '🇮🇳' },
        { code: 'te', label: 'Telugu (తెలుగు)', flag: '🇮🇳' },
        { code: 'kn', label: 'Kannada (కನ್ನಡ)', flag: '🇮🇳' },
        { code: 'ta', label: 'Tamil (தமிழ்)', flag: '🇮🇳' },
    ];

    const suggestions = [
        'ANALYZE LOW-STOCK TELEMETRY',
        'IDENTIFY RECENT LOGISTICS BREACHES',
        'PREDICT NEXT-CYCLE DEMAND',
        'AUDIT HIGH-RISK SECTORS',
    ];

    const loadSessions = useCallback(async () => {
        try {
            const res = await chatService.getSessions();
            setSessions(res || []);
        }
        catch (err) { console.error('Error loading sessions:', err); }
    }, []);

    useEffect(() => { loadSessions(); }, [loadSessions]);
    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    useEffect(() => {
        const handler = (e) => {
            if (langDropdownRef.current && !langDropdownRef.current.contains(e.target))
                setIsLangDropdownOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleInputChange = (e) => {
        setInput(e.target.value);
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
    };

    const handleEditClick = (msg, index) => {
        setEditingMessageId(index);
        setEditText(msg.content);
        setEditingDbId(msg.dbId);
    };

    const handleEditSave = async (index) => {
        if (!editText.trim()) return;
        setEditingMessageId(null);
        setLoading(true);
        try {
            const updated = await chatService.updateMessage(editingDbId, editText);
            const updatedMsgs = [...messages];
            updatedMsgs[index] = { type: 'user', content: updated.query, dbId: updated.id };
            if (index + 1 < messages.length && messages[index + 1].type === 'ai') {
                updatedMsgs[index + 1] = { type: 'ai', content: updated.response };
                setMessages(updatedMsgs);
            } else {
                setMessages([...updatedMsgs, { type: 'ai', content: updated.response }]);
            }
            loadSessions();
        } catch (err) {
            console.error('Edit error:', err);
            setMessages(p => [...p, { type: 'ai', content: 'ENCOUNTERED TERMINAL PARSING ERROR. RE-INITIATE SEQUENCE.' }]);
        } finally { setLoading(false); }
    };

    const handleSend = async (text = input) => {
        if (!text.trim() || loading) return;
        const userMessage = { type: 'user', content: text.toUpperCase() };
        const currentMessages = [...messages, userMessage];
        setMessages(currentMessages);
        setInput('');
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
        setLoading(true);
        try {
            const historyContext = messages.filter(m => m.type !== 'ai' || m.content !== messages[0].content);
            const response = await aiInsightsAPI.querySystem(text, historyContext, selectedLanguage);
            const aiMessage = { type: 'ai', content: response.data.content, data: response.data.data, dataType: response.data.type };
            const finalMessages = [...currentMessages, aiMessage];
            setMessages(finalMessages);

            const saveResult = await chatService.saveMessage(
                currentSessionId, text, response.data.content, response.data.type || 'unknown', selectedLanguage
            );
            if (!currentSessionId) {
                setCurrentSessionId(saveResult.session_id);
                setActiveSessionId(saveResult.session_id);
            }
            userMessage.dbId = saveResult.id;
            loadSessions();
        } catch (err) {
            console.error('Send error:', err);
            setMessages(p => [...p, { type: 'ai', content: 'SIGNAL LOSS. UNABLE TO PROCESS INTEL STREAM.' }]);
        } finally { setLoading(false); }
    };

    const handleNewChat = () => {
        setMessages([{ type: 'ai', content: WELCOME }]);
        setCurrentSessionId(null);
        setActiveSessionId(null);
    };

    const loadSession = async (sessionId) => {
        try {
            const sessionMessages = await chatService.getSessionMessages(sessionId);
            const uiMessages = [{ type: 'ai', content: WELCOME }];
            sessionMessages.forEach(msg => {
                uiMessages.push({ type: 'user', content: msg.query.toUpperCase(), dbId: msg.id });
                uiMessages.push({ type: 'ai', content: msg.response });
            });
            setMessages(uiMessages);
            setCurrentSessionId(sessionId);
            setActiveSessionId(sessionId);
        } catch (err) { console.error('Session load error:', err); }
    };

    const currentLang = languages.find(l => l.code === selectedLanguage);
    const isNewChat = messages.length === 1;

    return (
        <div className="flex w-full h-full bg-[#0F0F0F] text-white selection:bg-[#3B82F6]/30 overflow-hidden font-sans rounded-[48px] border border-white/5 shadow-2xl relative">

            {/* Background Grid Pattern */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#3B82F6 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

            {/* ── Intelligence Sidebar ── */}
            <aside className={`bg-[#0F0F0F]/80 backdrop-blur-2xl border-r border-white/5 transition-all duration-700 flex flex-col relative z-30 ${sidebarOpen ? 'w-[360px]' : 'w-[100px]'}`}>
                <div className="p-8 flex flex-col gap-8 flex-1 h-full">
                    <div className="flex items-center justify-between">
                        {sidebarOpen && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.1)]">
                                    <Cpu size={20} className="text-[#3B82F6]" />
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-[12px] font-black uppercase tracking-[0.3em] text-[#3B82F6]">Core Nexus</span>
                                    <div className="text-[9px] font-black text-[#444] uppercase tracking-widest font-mono">Archive v8.4</div>
                                </div>
                            </motion.div>
                        )}
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className={`w-12 h-12 rounded-2xl bg-[#111111] border border-white/5 flex items-center justify-center text-[#444] hover:text-[#3B82F6] transition-all hover:border-[#3B82F6]/30 shadow-xl ${!sidebarOpen && 'mx-auto'}`}
                        >
                            {sidebarOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
                        </button>
                    </div>

                    <button
                        onClick={handleNewChat}
                        className={`group flex items-center gap-5 bg-[#111111] border border-white/5 rounded-2xl p-5 hover:border-[#3B82F6]/50 transition-all shadow-2xl active:scale-95 ${!sidebarOpen && 'justify-center mx-auto w-14 h-14 p-0'}`}
                    >
                        <div className="w-10 h-10 rounded-xl bg-[#3B82F6] flex items-center justify-center text-[#0F0F0F] group-hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all shrink-0">
                            <Plus size={24} />
                        </div>
                        {sidebarOpen && <span className="text-[11px] font-black uppercase tracking-[0.3em] text-[#A0A0A0] group-hover:text-white transition-colors">Initiate Stream</span>}
                    </button>

                    <div className="mt-10 flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-3">
                        {sidebarOpen && <div className="text-[10px] font-black text-[#333] uppercase tracking-[0.4em] mb-6 ml-4">Temporal Archives</div>}

                        <AnimatePresence>
                            {sessions.length === 0 ? (
                                sidebarOpen && <div className="py-20 text-center text-[#222] text-[10px] uppercase font-black tracking-[0.3em] leading-relaxed italic">Matrix logs dormant</div>
                            ) : (
                                sessions.map((session, idx) => (
                                    <motion.button
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        key={session.session_id}
                                        onClick={() => loadSession(session.session_id)}
                                        className={`w-full group flex items-start gap-5 p-5 rounded-2xl transition-all border shadow-lg ${activeSessionId === session.session_id ? 'bg-[#3B82F6]/5 border-[#3B82F6]/30 text-[#3B82F6]' : 'border-transparent text-[#555] hover:bg-white/[0.02] hover:text-[#A0A0A0]'} ${!sidebarOpen && 'justify-center p-4'}`}
                                    >
                                        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-all ${activeSessionId === session.session_id ? 'bg-[#3B82F6]/10 border-[#3B82F6]/20' : 'bg-[#0F0F0F] border-white/5 group-hover:border-[#3B82F6]/20'}`}>
                                            <Hexagon size={18} className={activeSessionId === session.session_id ? 'text-[#3B82F6]' : 'text-[#333]'} />
                                        </div>
                                        {sidebarOpen && (
                                            <div className="flex-1 text-left min-w-0">
                                                <div className="text-[13px] font-black tracking-tighter truncate group-hover:text-white transition-colors uppercase">{session.preview || 'Null Identifier'}</div>
                                                <div className="flex items-center gap-2 mt-1.5">
                                                    <Clock size={10} className="text-[#333]" />
                                                    <div className="text-[9px] font-black text-[#333] uppercase tracking-widest group-hover:text-[#555] transition-colors">{relativeTime(session.last_message_at)}</div>
                                                </div>
                                            </div>
                                        )}
                                    </motion.button>
                                ))
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                <div className="p-8 border-t border-white/5 bg-[#0F0F0F]/50">
                    <div className={`flex items-center gap-5 ${!sidebarOpen && 'justify-center'}`}>
                        <div className="w-12 h-12 rounded-2xl bg-[#111111] border border-white/5 flex items-center justify-center text-[#444] group hover:border-[#3B82F6]/30 transition-all cursor-pointer shadow-xl overflow-hidden relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-[#3B82F6]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <Settings size={20} className="group-hover:rotate-90 transition-transform duration-1000 relative z-10" />
                        </div>
                        {sidebarOpen && (
                            <div className="flex-1">
                                <div className="text-[11px] font-black uppercase tracking-[0.3em] text-[#A0A0A0]">Nexus Console</div>
                                <div className="text-[9px] font-black text-[#333] uppercase tracking-widest mt-0.5">Link Optimized: 99.8%</div>
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            {/* ── Command Interface ── */}
            <main className="flex-1 flex flex-col relative overflow-hidden bg-[#0F0F0F]/30 backdrop-blur-md">

                {/* ── Enterprise Header ── */}
                <header className="h-[100px] px-12 border-b border-white/5 bg-[#0F0F0F]/80 backdrop-blur-3xl flex items-center justify-between sticky top-0 z-20">
                    <div className="flex items-center gap-8">
                        <div className="w-16 h-16 rounded-[24px] bg-[#111111] border border-white/5 flex items-center justify-center shadow-2xl relative group overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-[#3B82F6]/10 to-transparent animate-pulse" />
                            <Bot size={32} className="text-[#3B82F6] relative z-10 drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                            <div className="absolute bottom-2 right-2 w-3.5 h-3.5 rounded-full bg-emerald-500 border-[3px] border-[#0F0F0F] shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        </div>
                        <div className="space-y-1">
                            <div className="flex items-center gap-4">
                                <h1 className="text-[22px] font-black text-white tracking-tighter uppercase">Intelligence Core</h1>
                                <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-500 text-[10px] font-black uppercase tracking-[0.35em] shadow-[0_0_15px_rgba(16,185,129,0.1)]">Validated</div>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2">
                                    <Network size={12} className="text-[#3B82F6]/50" />
                                    <span className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em] italic font-mono lowercase opacity-50">Neural Stream Alpha-9</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <ShieldCheck size={12} className="text-blue-500/40" />
                                    <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em] italic">Encrypted</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-8" ref={langDropdownRef}>
                        <div className="hidden lg:flex flex-col items-end gap-1 px-8 border-r border-white/5">
                            <span className="text-[9px] font-black text-[#333] uppercase tracking-[0.4em]">Signal Latency</span>
                            <span className="text-[13px] font-black text-white tracking-widest font-mono">14.02ms</span>
                        </div>

                        <button
                            onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                            className="flex items-center gap-5 bg-[#111111] border border-white/5 rounded-2xl px-6 py-4 hover:border-[#3B82F6]/40 transition-all group shadow-2xl relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-[#3B82F6]/[0.02] group-hover:bg-[#3B82F6]/[0.05] transition-all" />
                            <span className="text-2xl grayscale group-hover:grayscale-0 transition-all relative z-10">{currentLang?.flag}</span>
                            <span className="text-[12px] font-black uppercase tracking-[0.3em] text-[#A0A0A0] group-hover:text-white relative z-10">{currentLang?.label.split(' ')[0]}</span>
                            <Globe size={16} className="text-[#333] group-hover:text-[#3B82F6] transition-all relative z-10" />
                        </button>

                        <AnimatePresence>
                            {isLangDropdownOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="absolute top-[110%] right-0 w-72 bg-[#111111] border border-white/5 rounded-[32px] shadow-[0_40px_80px_rgba(0,0,0,0.8)] overflow-hidden p-3 z-50"
                                >
                                    {languages.map(lang => (
                                        <button
                                            key={lang.code}
                                            onClick={() => { setSelectedLanguage(lang.code); setIsLangDropdownOpen(false); }}
                                            className={`w-full flex items-center gap-5 px-6 py-4 rounded-2xl transition-all ${selectedLanguage === lang.code ? 'bg-[#3B82F6]/10 text-[#3B82F6]' : 'text-[#555] hover:bg-white/[0.02] hover:text-[#A0A0A0]'}`}
                                        >
                                            <span className="text-2xl">{lang.flag}</span>
                                            <span className="text-[13px] font-black uppercase tracking-widest flex-1 text-left">{lang.label}</span>
                                            {selectedLanguage === lang.code && <Check size={20} />}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </header>

                {/* ── Transmission Feed ── */}
                <div className="flex-1 overflow-y-auto px-12 py-16 custom-scrollbar space-y-16">
                    {/* Welcome Suggestions */}
                    {isNewChat && (
                        <div className="max-w-5xl mx-auto space-y-16 mb-24">
                            <div className="text-center space-y-6">
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="inline-flex items-center gap-4 px-6 py-2 bg-[#3B82F6]/10 border border-[#3B82F6]/20 rounded-full text-[#3B82F6] text-[10px] font-black uppercase tracking-[0.5em] mb-4"
                                >
                                    <Sparkles size={14} />
                                    Cognitive Command Interface
                                </motion.div>
                                <h1 className="text-[56px] font-black text-white tracking-tighter leading-none uppercase italic">Access the Nexus</h1>
                                <p className="text-[#555] text-[18px] font-medium max-w-2xl mx-auto border-l-2 border-white/5 pl-8 italic">The nexus of operational logic. Interrogate the logistics matrix for high-velocity supply chain insights.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {suggestions.map((s, i) => (
                                    <motion.button
                                        key={i}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.1 }}
                                        onClick={() => handleSend(s)}
                                        className="text-left p-8 bg-[#111111] border border-white/5 rounded-[40px] hover:border-[#3B82F6]/40 hover:bg-[#3B82F6]/[0.02] transition-all group relative overflow-hidden shadow-2xl h-full flex flex-col justify-between hover:shadow-[0_20px_40px_rgba(59,130,246,0.05)]"
                                    >
                                        <div className="w-12 h-12 rounded-2xl bg-[#0F0F0F] border border-white/5 flex items-center justify-center text-[#333] group-hover:text-[#3B82F6] shadow-inner transition-all mb-8 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.1)]">
                                            <Zap size={22} />
                                        </div>
                                        <div className="space-y-4">
                                            <span className="text-[13px] font-black text-[#666] group-hover:text-white transition-colors leading-relaxed block tracking-tight">{s}</span>
                                            <div className="flex items-center gap-3 text-[9px] font-black text-[#222] uppercase tracking-widest group-hover:text-[#3B82F6]/40 transition-all">
                                                <span>Execute Command</span>
                                                <ChevronRight size={14} className="translate-x-[-4px] group-hover:translate-x-0 transition-transform" />
                                            </div>
                                        </div>
                                    </motion.button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="max-w-[1100px] mx-auto space-y-16">
                        {messages.map((msg, idx) => {
                            const isAi = msg.type === 'ai';
                            const isUser = msg.type === 'user';

                            return (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`flex flex-col gap-6 group ${isUser ? 'items-end' : 'items-start'}`}
                                >
                                    <div className={`flex items-end gap-8 ${isUser ? 'flex-row-reverse pl-24' : 'pr-24'}`}>

                                        {/* Avatar Layer */}
                                        <div className={`w-14 h-14 rounded-[20px] flex items-center justify-center border-2 shadow-2xl shrink-0 transition-all duration-500 hover:scale-110 ${isAi ? 'bg-[#0F0F0F] border-[#3B82F6]/30 text-[#3B82F6] shadow-[0_0_20px_rgba(59,130,246,0.15)]' : 'bg-[#3B82F6] border-[#3B82F6] text-[#0F0F0F] shadow-[0_0_20px_rgba(59,130,246,0.3)]'}`}>
                                            {isAi ? <Bot size={28} /> : <User size={28} />}
                                        </div>

                                        {/* Message Geometry */}
                                        <div className={`relative px-10 py-8 rounded-[40px] max-w-full shadow-2xl text-[16px] leading-relaxed tracking-tight ${isAi ? 'bg-[#111111] border border-white/5 text-[#AAA] rounded-bl-[4px] font-medium' : 'bg-white/[0.04] border border-white/10 text-white rounded-br-[4px] font-black uppercase italic tracking-widest text-[14px]'}`}>

                                            {editingMessageId === idx ? (
                                                <div className="space-y-8 w-[450px] max-w-full">
                                                    <textarea
                                                        value={editText}
                                                        onChange={e => setEditText(e.target.value)}
                                                        className="w-full bg-[#0F0F0F] border border-[#3B82F6]/40 rounded-[32px] p-8 text-white outline-none focus:border-[#3B82F6] transition-all resize-none shadow-inner"
                                                        rows={3}
                                                        autoFocus
                                                    />
                                                    <div className="flex gap-6">
                                                        <button
                                                            onClick={() => setEditingMessageId(null)}
                                                            className="flex-1 h-14 bg-[#111111] border border-white/5 text-[#555] text-[11px] font-black uppercase tracking-widest rounded-2xl hover:text-white transition-all"
                                                        >
                                                            Abort
                                                        </button>
                                                        <button
                                                            onClick={() => handleEditSave(idx)}
                                                            className="flex-1 h-14 bg-[#3B82F6] text-[#0F0F0F] text-[11px] font-black uppercase tracking-widest rounded-2xl hover:shadow-[0_10px_30px_rgba(59,130,246,0.4)] transition-all"
                                                        >
                                                            Re-Calibrate
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="relative group/content">
                                                    <p className={isAi ? 'whitespace-pre-wrap' : 'leading-loose whitespace-pre-wrap'}>
                                                        {isAi ? (
                                                            msg.content.split('\n\n🛡️')[0].split(/(\[[A-Za-z0-9\s_-]+\]\s*(?:(?:[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])\s*)?)/g).map((part, i) => {
                                                                const actionMatch = part.match(/^\[([A-Za-z0-9\s_-]+)\]\s*((?:[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]))?/);
                                                                if (actionMatch) {
                                                                    const actionName = actionMatch[1];
                                                                    const icon = actionMatch[2];
                                                                    return (
                                                                        <button
                                                                            key={i}
                                                                            onClick={() => handleSend(actionName)}
                                                                            className="inline-flex items-center gap-2 px-3 py-1.5 mt-2 mb-2 mr-2 bg-[#3B82F6]/10 hover:bg-[#3B82F6]/20 border border-[#3B82F6]/40 text-[#3B82F6] rounded-xl text-[11px] font-black uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(59,130,246,0.1)] hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:-translate-y-0.5 active:scale-95"
                                                                        >
                                                                            {icon && <span className="text-[14px]">{icon}</span>}
                                                                            {actionName}
                                                                        </button>
                                                                    );
                                                                }
                                                                return <span key={i}>{part}</span>;
                                                            })
                                                        ) : msg.content}
                                                    </p>

                                                    {isUser && msg.dbId && (
                                                        <button
                                                            onClick={() => handleEditClick(msg, idx)}
                                                            className="absolute -left-16 top-0 w-10 h-10 bg-[#111111] border border-white/5 rounded-xl flex items-center justify-center text-[#222] hover:text-[#3B82F6] transition-all opacity-0 group-hover/content:opacity-100 shadow-xl"
                                                            title="Recalibrate Signal"
                                                        >
                                                            <Edit3 size={16} />
                                                        </button>
                                                    )}

                                                    {isAi && msg.content.includes('🛡️') && (
                                                        <div className="mt-8 pt-8 border-t border-white/5 flex flex-wrap gap-4 items-center">
                                                            <div className="flex items-center gap-2.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.05)] cursor-default">
                                                                <ShieldCheck size={12} className="text-emerald-500" />
                                                                <span className="text-[9px] font-black text-emerald-500 uppercase tracking-[0.2em] font-mono">Verified Intel</span>
                                                            </div>
                                                            <div className="flex items-center gap-2.5 px-3 py-1.5 bg-[#3B82F6]/10 border border-[#3B82F6]/20 rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.05)] cursor-default">
                                                                <Database size={12} className="text-[#3B82F6]" />
                                                                <span className="text-[9px] font-black text-[#3B82F6] uppercase tracking-[0.2em] font-mono">Source: PostgreSQL</span>
                                                            </div>
                                                            <div className="flex items-center gap-2.5 px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.05)] cursor-default">
                                                                <Zap size={12} className="text-blue-500" />
                                                                <span className="text-[9px] font-black text-blue-500 uppercase tracking-[0.2em] font-mono">High Confidence</span>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {isAi && msg.dataType === 'risk_summary' && msg.data && (
                                                        <div className="mt-10 pt-10 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            {msg.data.map((risk, i) => (
                                                                <div key={i} className="flex items-center gap-5 p-5 bg-[#0F0F0F] border border-white/5 rounded-[24px] group/risk hover:border-red-500/30 transition-all shadow-xl">
                                                                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)] animate-pulse" />
                                                                    <span className="text-[13px] font-black text-[#555] uppercase tracking-widest group-hover/risk:text-white transition-colors">{risk.title}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className={`mx-24 flex items-center gap-3 text-[10px] font-black text-[#222] uppercase tracking-[0.4em] opacity-0 group-hover:opacity-100 transition-opacity`}>
                                        <div className="flex items-center gap-2">
                                            <Activity size={10} />
                                            <span>TELEMETRY PKT: #{(idx + 1).toString().padStart(3, '0')}</span>
                                        </div>
                                        <div className="w-1 h-1 rounded-full bg-[#111]" />
                                        <span>SECURE STREAM</span>
                                    </div>
                                </motion.div>
                            );
                        })}

                        {/* Loading pulse */}
                        {loading && (
                            <div className="flex flex-col gap-6 items-start">
                                <div className="flex items-center gap-8">
                                    <div className="w-14 h-14 rounded-[20px] bg-[#111111] border border-[#3B82F6]/50 flex items-center justify-center text-[#3B82F6] shadow-[0_0_30px_rgba(59,130,246,0.2)] relative overflow-hidden">
                                        <RefreshCw size={24} className="animate-spin" style={{ animationDuration: '3s' }} />
                                        <div className="absolute inset-0 bg-[#3B82F6]/5 animate-pulse" />
                                    </div>
                                    <div className="px-10 py-6 bg-[#111111] border border-white/5 rounded-[32px] rounded-bl-[4px] shadow-2xl flex items-center gap-4">
                                        <div className="flex gap-2">
                                            <span className="w-2 h-2 rounded-full bg-[#3B82F6] animate-bounce [animation-delay:-0.3s]" />
                                            <span className="w-2 h-2 rounded-full bg-[#3B82F6] animate-bounce [animation-delay:-0.15s]" />
                                            <span className="w-2 h-2 rounded-full bg-[#3B82F6] animate-bounce" />
                                        </div>
                                        <span className="ml-6 text-[11px] font-black uppercase tracking-[0.4em] text-[#444] animate-pulse">Neural Signal Parsing...</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} className="h-24" />
                    </div>
                </div>

                {/* ── Fixed Command Console ── */}
                <div className="px-12 pb-12 pt-6 bg-gradient-to-t from-[#0F0F0F] via-[#0F0F0F] to-transparent sticky bottom-0 z-30">
                    <div className="max-w-[1000px] mx-auto relative group">

                        {/* Console Frame */}
                        <div className="bg-[#111111] border border-white/5 rounded-[40px] shadow-[0_40px_100px_rgba(0,0,0,0.8)] overflow-hidden transition-all focus-within:border-[#3B82F6]/40 focus-within:shadow-[0_40px_100px_rgba(59,130,246,0.15)] relative group/frame">
                            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.01] to-transparent pointer-events-none" />

                            <div className="absolute left-10 top-1/2 -translate-y-1/2 flex items-center gap-4 text-[#222] group-focus-within:text-[#3B82F6] transition-all relative z-10">
                                <Terminal size={24} className="drop-shadow-2xl" />
                                <div className="w-[2px] h-10 bg-white/5 mx-2 rounded-full" />
                            </div>

                            <textarea
                                ref={textareaRef}
                                rows={1}
                                placeholder="EXECUTE INTELLIGENCE QUERY..."
                                value={input}
                                onChange={handleInputChange}
                                onKeyDown={handleKeyDown}
                                className="w-full bg-transparent text-white pl-32 pr-32 py-10 text-[16px] font-black uppercase tracking-widest outline-none resize-none placeholder:text-[#222] h-[90px] custom-scrollbar relative z-10 leading-none italic"
                            />

                            <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-5 z-20">
                                {input.length > 0 && (
                                    <button
                                        onClick={() => setInput('')}
                                        className="w-12 h-12 flex items-center justify-center text-[#222] hover:text-red-500 transition-all rounded-xl hover:bg-red-500/5 shadow-inner"
                                        title="Flush Buffer"
                                    >
                                        <X size={20} />
                                    </button>
                                )}
                                <button
                                    onClick={() => handleSend()}
                                    disabled={!input.trim() || loading}
                                    className={`w-16 h-16 rounded-[24px] flex items-center justify-center transition-all shadow-2xl active:scale-95 ${input.trim() && !loading ? 'bg-[#3B82F6] text-[#0F0F0F] shadow-[0_15px_30px_rgba(59,130,246,0.35)]' : 'bg-[#0F0F0F] border border-white/5 text-[#222] cursor-not-allowed'}`}
                                >
                                    <Send size={28} className={input.trim() ? 'translate-x-[2px] shadow-2xl' : ''} />
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between px-10 mt-6">
                            <div className="flex items-center gap-10">
                                <div className="flex items-center gap-4">
                                    <div className="px-2 py-0.5 bg-white/5 rounded-md text-[9px] font-black text-[#333] tracking-widest border border-white/5">ENTER</div>
                                    <span className="text-[10px] font-black text-[#333] uppercase tracking-[0.3em] font-mono">EXECUTE</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="px-2 py-0.5 bg-white/5 rounded-md text-[9px] font-black text-[#333] tracking-widest border border-white/5">SHIFT+ENTER</div>
                                    <span className="text-[10px] font-black text-[#333] uppercase tracking-[0.3em] font-mono">NEW LINE</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/30" />
                                <span className="text-[10px] font-black text-emerald-900/30 uppercase tracking-[0.4em] font-mono">SIGNAL STABLE</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3B82F6; }
                
                @keyframes shimmer {
                    from { transform: translateX(-100%); }
                    to { transform: translateX(100%); }
                }
                .animate-shimmer {
                    animation: shimmer 2s infinite linear;
                }
            `}</style>
        </div>
    );
}
