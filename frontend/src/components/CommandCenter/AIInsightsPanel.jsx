import React from 'react';
import { Activity, Cpu, Zap, AlertOctagon, Check, ShieldCheck, TrendingUp, Sparkles, Brain, Network, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AIInsightsPanel = ({ riskEngine }) => {
    const aiText = riskEngine?.synthesis?.summary || "Neural core stabilizing global telemetry. Awaiting baseline equilibrium indicators.";
    const playbook = riskEngine?.synthesis?.mitigationPlaybook || [];
    const isActive = riskEngine?.alertLevel !== 'NOMINAL';
    const riskScore = riskEngine?.synthesis?.unifiedRiskScore || 0;

    return (
        <div className="bg-[#0B0B0B]/40 rounded-[32px] p-10 flex flex-col lg:flex-row gap-12 relative overflow-hidden group">
            {/* Background Grain Accent */}
            <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#3B82F6 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

            <div className="lg:w-1/3 flex flex-col justify-center lg:border-r border-white/5 lg:pr-12 space-y-8 relative z-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#0B0B0B] border border-white/5 flex items-center justify-center text-[#3B82F6] shadow-xl group-hover:shadow-[0_0_25px_rgba(59,130,246,0.15)] transition-all animate-pulse">
                            <Brain size={24} />
                        </div>
                        <div className="space-y-0.5">
                            <h3 className="text-[14px] font-black text-white uppercase tracking-[0.4em] italic">Neural Core</h3>
                            <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                <span className="text-[9px] font-black text-[#333] uppercase tracking-widest font-mono italic">Agi-Command Active</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="text-[10px] font-black text-[#222] uppercase tracking-[0.4em] ml-1">Threat Vector Index</div>
                    <div className={`text-7xl font-black tracking-tighter italic drop-shadow-2xl flex items-baseline gap-3 ${isActive ? 'text-red-500' : 'text-emerald-500'}`}>
                        {riskScore}
                        <span className="text-sm text-[#222] tracking-[0.5em] font-mono not-italic uppercase group-hover:text-[#444] transition-colors">PTS</span>
                    </div>
                </div>

                <div className="p-6 bg-[#0B0B0B] border border-white/5 rounded-[24px] shadow-inner relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-[0.03] text-[#3B82F6]">
                        <Zap size={60} />
                    </div>
                    <p className="text-[13px] font-medium text-[#777] leading-relaxed font-mono italic relative z-10 selection:bg-[#3B82F6]/30">
                        "{aiText}"
                    </p>
                </div>
            </div>

            <div className="lg:w-2/3 flex flex-col justify-center space-y-8 relative z-10">
                <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-3">
                        <Activity size={14} className="text-[#333]" />
                        <h4 className="text-[11px] font-black text-[#444] tracking-[0.4em] uppercase">Strategic Playbook Execution</h4>
                    </div>
                    <div className="text-[9px] font-black text-[#222] uppercase tracking-widest italic">Live Optimization</div>
                </div>

                {playbook.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <AnimatePresence>
                            {playbook.map((action, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="flex items-start gap-5 bg-[#0B0B0B] p-5 rounded-[24px] border border-white/5 hover:border-[#3B82F6]/30 transition-all group/card relative overflow-hidden shadow-xl"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.01] to-transparent pointer-events-none" />
                                    <div className={`mt-0.5 p-2 rounded-xl shadow-lg shrink-0 transition-transform group-hover/card:scale-110 ${action.priority === 'high' ? 'bg-red-500/10 border border-red-500/20 text-red-500' : 'bg-[#3B82F6]/10 border border-[#3B82F6]/20 text-[#3B82F6]'}`}>
                                        {action.priority === 'high' ? <ShieldCheck size={16} /> : <Zap size={16} />}
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[13px] font-black text-white tracking-tight leading-tight uppercase italic group-hover/card:text-[#3B82F6] transition-colors">{action.action}</p>
                                        <p className="text-[9px] font-black text-[#333] font-mono mt-1 uppercase tracking-widest italic group-hover/card:text-[#555] transition-colors">Target: {action.targetModule}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                ) : (
                    <div className="py-16 flex flex-col items-center justify-center text-center bg-[#0B0B0B]/30 border border-dashed border-white/5 rounded-[40px] gap-6 group/nominal">
                        <div className="w-16 h-16 rounded-full bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover/nominal:scale-110 transition-transform duration-700">
                            <Check size={32} />
                        </div>
                        <div className="space-y-2">
                            <span className="text-[14px] font-black text-white italic block">Strategic Protocol Nominal</span>
                            <span className="text-[9px] font-black text-[#222] uppercase tracking-[0.3em]">No Real-time Overrides Required</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
