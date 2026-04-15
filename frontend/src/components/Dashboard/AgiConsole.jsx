import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { Brain, Terminal, Cpu, Zap, Activity, ShieldCheck, Database, Network } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5002';

export default function AgiConsole() {
    const [messages, setMessages] = useState([]);
    const scrollRef = useRef(null);

    useEffect(() => {
        const socket = io(SOCKET_URL, {
            withCredentials: true,
            transports: ['websocket', 'polling']
        });

        socket.on('agi_stream', (data) => {
            setMessages(prev => [...prev, data].slice(-100)); // Increased buffer for enterprise view
        });

        return () => socket.disconnect();
    }, []);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const getAgentColor = (agent) => {
        if (agent?.includes('Orchestrator')) return '#3B82F6'; // Gold
        if (agent?.includes('Logistics')) return '#3E94FF'; // Blue
        if (agent?.includes('CFO')) return '#4ADE80'; // Green
        if (agent?.includes('Risk') || agent?.includes('Evaluator')) return '#F87171'; // Red
        if (agent?.includes('Diplomat')) return '#A78BFA'; // Purple
        return '#A0A0A0'; // Gray
    };

    const getAgentIcon = (agent) => {
        if (agent?.includes('Orchestrator')) return <Brain size={14} />;
        if (agent?.includes('Logistics')) return <Network size={14} />;
        if (agent?.includes('CFO')) return <Database size={14} />;
        if (agent?.includes('Risk')) return <ShieldCheck size={14} />;
        return <Terminal size={14} />;
    };

    return (
        <div className="flex flex-col h-full bg-[#000000] rounded-[48px] overflow-hidden group">

            {/* ── Console Header ── */}
            <div className="px-10 py-8 border-b border-white/[0.03] flex items-center justify-between bg-gradient-to-r from-black via-black to-[#3B82F6]/5">
                <div className="flex items-center gap-5">
                    <div className="w-10 h-10 rounded-xl bg-[#111] border border-white/5 flex items-center justify-center text-[#3B82F6] shadow-xl group-hover:scale-110 transition-transform">
                        <Cpu size={18} />
                    </div>
                    <div className="space-y-0.5">
                        <h3 className="text-[13px] font-black text-white uppercase tracking-[0.4em] italic">Neural Logic Trace</h3>
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
                            <span className="text-[9px] font-black text-[#333] uppercase tracking-widest font-mono italic lowercase">Agi-Core: 0xFD420</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="px-3 py-1 bg-white/[0.02] border border-white/5 rounded-lg text-[8px] font-black text-[#555] uppercase tracking-widest italic group-hover:text-[#3B82F6] transition-colors">
                        Protocol: Secure-WS
                    </div>
                </div>
            </div>

            {/* ── Stream Terminal ── */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto px-10 py-10 space-y-6 custom-scrollbar bg-[radial-gradient(circle_at_center,_rgba(59,130,246,0.02)_0%,_transparent_100%)]"
                style={{ scrollBehavior: 'smooth' }}
            >
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center gap-8 py-24 opacity-60">
                        <div className="relative">
                            <div className="w-16 h-16 rounded-full border border-white/5 flex items-center justify-center text-[#222] animate-pulse">
                                <Activity size={32} />
                            </div>
                        </div>
                        <div className="text-center space-y-3">
                            <p className="text-[11px] font-black text-[#444] uppercase tracking-[0.5em] italic">Awaiting Cognitive Pulse...</p>
                            <p className="text-[9px] font-black text-[#222] uppercase tracking-[0.3em]">Triggering Event Required</p>
                        </div>
                    </div>
                ) : (
                    <AnimatePresence initial={false}>
                        {messages.map((msg, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                className="group/msg relative"
                            >
                                <div className="flex items-start gap-6">
                                    <div
                                        className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center shadow-2xl transition-all group-hover/msg:scale-110"
                                        style={{ backgroundColor: `${getAgentColor(msg.agent)}15`, border: `1px solid ${getAgentColor(msg.agent)}30`, color: getAgentColor(msg.agent) }}
                                    >
                                        {getAgentIcon(msg.agent)}
                                    </div>
                                    <div className="flex-1 space-y-2 pb-6 border-b border-white/[0.02] group-last:border-none">
                                        <div className="flex items-center gap-3">
                                            <span className="text-[10px] font-black uppercase tracking-[0.3em] italic" style={{ color: getAgentColor(msg.agent) }}>
                                                {msg.agent}
                                            </span>
                                            <span className="text-[8px] font-black text-[#111] uppercase tracking-widest font-mono italic">
                                                {new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                            </span>
                                        </div>
                                        <p className="text-[13px] font-medium text-[#777] leading-relaxed group-hover/msg:text-white transition-colors duration-500 font-mono tracking-tight selection:bg-[#3B82F6]/30 italic">
                                            {msg.thought}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </div>

            {/* ── Console Footer ── */}
            <div className="px-10 py-6 border-t border-white/[0.03] bg-black/40 backdrop-blur-3xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                        <span className="text-[9px] font-black text-[#333] uppercase tracking-widest">Thought Pipeline Latency: 42ms</span>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <span className="text-[9px] font-black text-[#444] uppercase tracking-widest italic font-mono lowercase">0x882_Logic_Gate</span>
                    <div className="w-px h-3 bg-white/5" />
                    <button className="text-[9px] font-black text-[#3B82F6] hover:text-white transition-colors uppercase tracking-[0.4em] flex items-center gap-2">
                        System Audit <Zap size={10} />
                    </button>
                </div>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3B82F6; }
            `}</style>
        </div>
    );
}
