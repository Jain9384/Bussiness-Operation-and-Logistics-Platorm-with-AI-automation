import React, { useState } from 'react';
import { ShieldAlert, AlertOctagon, AlertTriangle, Cpu, Zap, Play, Loader2, CheckCircle2 } from 'lucide-react';

export const RiskCard = ({ risk, onMitigate }) => {
    const [isExecuting, setIsExecuting] = useState(false);

    const handleMitigate = async (action) => {
        setIsExecuting(true);
        try {
            await onMitigate(risk.risk_id, { type: action.auto_executable ? 'auto' : 'manual', action: action.action });
        } catch (err) {
            console.error('Mitigation failed:', err);
        } finally {
            setIsExecuting(false);
        }
    };

    const isCritical = risk.severity === 'critical' || risk.severity === 'CRITICAL';
    const isHigh = risk.severity === 'high' || risk.severity === 'HIGH';

    const getSeverityStyles = () => {
        if (isCritical) return {
            border: 'border-red-500/40 shadow-[0_0_30px_rgba(239,68,68,0.1)]',
            icon: AlertOctagon,
            iconClass: 'text-red-500',
            badge: 'bg-red-500/10 text-red-500',
            glow: 'after:content-[""] after:absolute after:inset-0 after:bg-red-500/5 after:animate-pulse'
        };
        if (isHigh) return {
            border: 'border-[#3B82F6]/40 shadow-[0_0_30px_rgba(59,130,246,0.1)]',
            icon: AlertTriangle,
            iconClass: 'text-[#3B82F6]',
            badge: 'bg-[#3B82F6]/10 text-[#3B82F6]',
            glow: ''
        };
        return {
            border: 'border-[#222222]',
            icon: ShieldAlert,
            iconClass: 'text-[#444]',
            badge: 'bg-[#222] text-[#777]',
            glow: ''
        };
    };

    const styles = getSeverityStyles();

    return (
        <div className={`bg-[#111111] border ${styles.border} rounded-[40px] p-8 flex flex-col relative overflow-hidden group hover:border-[#3B82F6]/30 transition-all duration-500 shadow-2xl ${styles.glow}`}>
            {/* Visual Background Accent */}
            <div className="absolute top-0 right-0 p-10 opacity-[0.02] text-[#3B82F6] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                <styles.icon size={150} />
            </div>

            {/* Header */}
            <header className="flex items-start justify-between mb-8 relative z-10">
                <div className="flex items-center gap-6">
                    <div className={`w-16 h-16 rounded-2xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center ${styles.iconClass} shadow-xl group-hover:scale-105 transition-transform`}>
                        <styles.icon size={28} />
                    </div>
                    <div className="space-y-1">
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-[#333] bg-[#0B0B0B] border border-[#222] px-3 py-1 rounded-lg uppercase tracking-widest leading-none">
                                {risk.risk_number}
                            </span>
                            <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-lg leading-none ${styles.badge}`}>
                                {risk.severity} Tier
                            </span>
                        </div>
                        <h4 className="text-[18px] font-black text-white tracking-tighter uppercase line-clamp-1">{risk.title}</h4>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-[28px] font-black text-white tracking-tighter leading-none">{(parseFloat(risk.risk_score || 0)).toFixed(1)}</div>
                    <div className="text-[9px] font-black text-[#444] uppercase tracking-widest mt-1">Index Score</div>
                </div>
            </header>

            {/* Description Body */}
            <div className="flex-1 space-y-4 mb-8 relative z-10">
                <p className="text-[13px] font-medium text-[#777] leading-relaxed tracking-tight line-clamp-3 italic">
                    {risk.description}
                </p>
                {risk.impact_description && (
                    <div className="flex items-start gap-3 p-4 bg-[#0B0B0B] border-l-2 border-[#3B82F6]/40 rounded-r-2xl">
                        <div className="text-[#3B82F6] shrink-0 mt-0.5"><Zap size={14} /></div>
                        <p className="text-[11px] font-black text-[#555] uppercase tracking-widest leading-normal">
                            Impact Profile: {risk.impact_description}
                        </p>
                    </div>
                )}
            </div>

            {/* Intelligence Playbook */}
            <div className="mt-auto pt-8 border-t border-white/5 relative z-10">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-500">
                            <Cpu size={16} />
                        </div>
                        <span className="text-[10px] font-black text-purple-500/60 uppercase tracking-widest">Neural Recommendation</span>
                    </div>
                    <span className="text-[9px] font-black text-[#333] uppercase tracking-widest">
                        {(risk.ai_confidence * 100).toFixed(0)}% Confidence
                    </span>
                </div>

                <div className="space-y-3">
                    {risk.ai_recommendations && risk.ai_recommendations.length > 0 ? (
                        risk.ai_recommendations.map((rec, idx) => (
                            <button
                                key={idx}
                                disabled={isExecuting || risk.status === 'mitigating' || risk.status === 'resolved'}
                                onClick={() => handleMitigate(rec)}
                                className={`
                                    w-full h-14 flex items-center justify-between px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all
                                    disabled:opacity-50 disabled:cursor-not-allowed
                                    ${rec.auto_executable
                                        ? 'bg-purple-500/5 border border-purple-500/20 text-[#A855F7] hover:bg-purple-500/10 hover:border-purple-500/40 shadow-xl'
                                        : 'bg-[#0B0B0B] border border-[#222222] text-[#444] hover:text-white hover:border-[#333]'}
                                `}
                            >
                                <span className="flex items-center gap-4">
                                    {rec.auto_executable ? <Zap size={14} className="animate-pulse" /> : <Play size={14} />}
                                    <span className="truncate">{rec.action}</span>
                                </span>
                                {rec.auto_executable && <span className="text-[8px] opacity-40 px-2 py-0.5 border border-current rounded-full italic">Auto-Protocol</span>}
                            </button>
                        ))
                    ) : (
                        <div className="h-14 flex items-center justify-center bg-[#0B0B0B] border border-[#222] border-dashed rounded-2xl text-[9px] font-black text-[#222] uppercase tracking-[0.2em] italic">
                            Manual Mitigation Protocol Required
                        </div>
                    )}
                </div>
            </div>

            {/* Operations Overlay */}
            {(risk.status === 'mitigating' || isExecuting) && (
                <div className="absolute inset-0 bg-[#0B0B0B]/80 backdrop-blur-md flex flex-col items-center justify-center z-[20] transition-all animate-in fade-in duration-500">
                    <div className="space-y-6 text-center">
                        <div className="relative w-20 h-20 mx-auto">
                            <div className="absolute inset-0 border-4 border-[#3B82F6]/10 rounded-full" />
                            <div className="absolute inset-0 border-4 border-t-[#3B82F6] rounded-full animate-spin" />
                            <div className="absolute inset-0 flex items-center justify-center text-[#3B82F6]">
                                <Loader2 size={32} className="animate-pulse" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <h5 className="text-white text-[14px] font-black uppercase tracking-[0.3em] italic">Executing Playbook</h5>
                            <p className="text-[#3B82F6] text-[9px] font-black uppercase tracking-widest animate-pulse">Initializing Countermeasures...</p>
                        </div>
                    </div>
                </div>
            )}

            {risk.status === 'resolved' && (
                <div className="absolute inset-0 bg-[#0B0B0B]/90 backdrop-blur-md flex flex-col items-center justify-center z-[20] animate-in slide-in-from-bottom duration-700">
                    <div className="space-y-6 text-center">
                        <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-emerald-500 mx-auto shadow-[0_0_50px_rgba(16,185,129,0.1)]">
                            <CheckCircle2 size={40} />
                        </div>
                        <div className="space-y-1">
                            <h5 className="text-emerald-500 text-[18px] font-black uppercase tracking-[0.4em] italic leading-none">Resolved</h5>
                            <p className="text-[#333] text-[9px] font-black uppercase tracking-widest">Threat Terminated Successfully</p>
                        </div>
                    </div>
                    {/* Visual Success Accent */}
                    <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-40 h-40 bg-emerald-500/10 blur-[60px] pointer-events-none" />
                </div>
            )}
        </div>
    );
};
