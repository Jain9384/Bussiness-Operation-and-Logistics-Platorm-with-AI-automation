import React from 'react';
import { AlertTriangle, Clock, Zap, ShieldAlert, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

export const RiskTicker = ({ alerts }) => {
    if (!alerts || alerts.length === 0) return null;

    return (
        <div className="bg-[#0B0B0B] border-y border-white/5 py-3 overflow-hidden flex items-center shadow-2xl relative">
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent pointer-events-none" />

            <div className="bg-[#111111] text-[#3B82F6] font-black px-8 py-2.5 flex items-center gap-4 whitespace-nowrap z-20 border-r border-white/5 shadow-[20px_0_40px_rgba(0,0,0,0.8)]">
                <div className="relative">
                    <ShieldAlert size={18} className="animate-pulse" />
                    <div className="absolute inset-0 bg-[#3B82F6]/20 blur-md animate-pulse rounded-full" />
                </div>
                <span className="text-[11px] uppercase tracking-[0.5em] italic">Strategic Telemetry</span>
            </div>

            <div className="flex-1 overflow-hidden relative z-10">
                <div className="animate-marquee whitespace-nowrap flex items-center gap-16 py-1">
                    {alerts.map((alert, idx) => (
                        <div key={idx} className="flex items-center gap-5 group cursor-default">
                            <div className={`w-2.5 h-2.5 rounded-full ${alert.severity === 'critical' ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)] animate-pulse' : 'bg-[#3B82F6] shadow-[0_0_10px_rgba(59,130,246,0.4)]'}`} />
                            <span className="text-white/80 text-[13px] font-black uppercase tracking-widest group-hover:text-white transition-colors italic">{alert.message}</span>
                            <div className="flex items-center gap-2 px-3 py-1 bg-white/[0.03] border border-white/5 rounded-lg">
                                <Clock size={10} className="text-[#333]" />
                                <span className="text-[#444] text-[9px] font-mono font-black italic">{new Date().toLocaleTimeString([], { hour12: false })}</span>
                            </div>
                        </div>
                    ))}
                    {/* Duplicate for seamless scrolling loop */}
                    {alerts.map((alert, idx) => (
                        <div key={`dup-${idx}`} className="flex items-center gap-5 group cursor-default">
                            <div className={`w-2.5 h-2.5 rounded-full ${alert.severity === 'critical' ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)] animate-pulse' : 'bg-[#3B82F6] shadow-[0_0_10px_rgba(59,130,246,0.4)]'}`} />
                            <span className="text-white/80 text-[13px] font-black uppercase tracking-widest group-hover:text-white transition-colors italic">{alert.message}</span>
                            <div className="flex items-center gap-2 px-3 py-1 bg-white/[0.03] border border-white/5 rounded-lg">
                                <Clock size={10} className="text-[#333]" />
                                <span className="text-[#444] text-[9px] font-mono font-black italic">{new Date().toLocaleTimeString([], { hour12: false })}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
