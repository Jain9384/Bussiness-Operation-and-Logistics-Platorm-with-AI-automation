import React, { useMemo } from 'react';
import { BarChart3, AlertTriangle, AlertCircle, CheckCircle, Wifi, WifiOff, Zap, ShieldAlert, Cpu, Activity, ChevronRight, Lightbulb } from 'lucide-react';
import { useBottleneckMonitor } from '../../hooks/useBottleneckMonitor';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Severity sort order
 */
const SEVERITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };

/**
 * Formats the "last updated" timestamp into a human-readable string.
 */
function formatSecondsAgo(s) {
    if (s < 5) return 'just now';
    if (s < 60) return `${s}s ago`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    return `${Math.floor(m / 60)}h ago`;
}

export default function BottleneckPanel() {
    const { bottlenecks, riskAlerts, connected, secondsAgo, lastUpdated } = useBottleneckMonitor();

    // Sort bottlenecks by severity
    const sortedBottlenecks = useMemo(() => {
        if (!bottlenecks?.bottlenecks) return null;
        return [...bottlenecks.bottlenecks].sort(
            (a, b) => (SEVERITY_ORDER[a.severity] ?? 99) - (SEVERITY_ORDER[b.severity] ?? 99)
        );
    }, [bottlenecks]);

    // Sorted risk alerts (top 5)
    const sortedAlerts = useMemo(() => {
        if (!riskAlerts?.alerts) return null;
        return [...riskAlerts.alerts]
            .sort((a, b) => (SEVERITY_ORDER[a.severity] ?? 99) - (SEVERITY_ORDER[b.severity] ?? 99))
            .slice(0, 5);
    }, [riskAlerts]);

    const isHealthy = sortedBottlenecks?.length === 1 &&
        sortedBottlenecks[0]?.type === 'no_bottlenecks';

    const loading = !bottlenecks && !riskAlerts;

    return (
        <div className="w-full bg-[#111111] p-10 border border-white/5 rounded-[48px] shadow-2xl relative overflow-hidden group">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-[400px] h-full bg-gradient-to-l from-[#3B82F6]/[0.02] to-transparent pointer-events-none" />

            {/* ── Header ── */}
            <div className="flex items-center justify-between mb-12 relative z-10">
                <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-[#0B0B0B] border border-white/5 flex items-center justify-center text-[#3B82F6] shadow-xl group-hover:shadow-[0_0_20px_rgba(59,130,246,0.1)] transition-all">
                        <BarChart3 size={20} />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-[14px] font-black text-white uppercase tracking-[0.3em]">Operational Monitoring</h3>
                        <div className="flex items-center gap-2.5">
                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/40 border border-white/5">
                                <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]'}`} />
                                <span className="text-[9px] font-black text-[#444] uppercase tracking-widest">{connected ? 'Live Stream' : 'Polling'}</span>
                            </div>
                            <span className="text-[10px] font-black text-[#222] uppercase tracking-widest italic">
                                {lastUpdated ? `Sync: ${formatSecondsAgo(secondsAgo)}` : 'Initializing Link…'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {[1, 2].map((i) => (
                        <div key={i} className="h-48 bg-white/[0.02] border border-white/5 rounded-3xl animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

                    {/* ── LEFT: Bottleneck Detection ── */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between px-2">
                            <div className="flex items-center gap-3">
                                <Activity size={14} className="text-[#3B82F6]/50" />
                                <p className="text-[11px] font-black text-[#555] uppercase tracking-[0.2em]">Flow Detection</p>
                            </div>
                            {!isHealthy && sortedBottlenecks && (
                                <span className="px-2.5 py-1 bg-[#111111] border border-[#3B82F6]/30 rounded-lg text-[#3B82F6] text-[10px] font-black shadow-lg shadow-[#3B82F6]/5 animate-pulse">
                                    {sortedBottlenecks.length} ACTIVE
                                </span>
                            )}
                        </div>

                        {isHealthy ? (
                            <div className="py-12 flex flex-col items-center justify-center text-center bg-[#0B0B0B]/50 border border-white/5 rounded-[32px] shadow-inner group/healthy">
                                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 mb-6 group-hover/healthy:scale-110 transition-transform">
                                    <CheckCircle size={32} />
                                </div>
                                <span className="text-[14px] font-black text-white italic tracking-tight mb-1">System Equilibrium Reached</span>
                                <span className="text-[9px] font-black text-[#333] uppercase tracking-[0.2em]">Zero Operational Friction Detected</span>
                            </div>
                        ) : (
                            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-3 custom-scrollbar">
                                <AnimatePresence>
                                    {sortedBottlenecks?.map((b, idx) => (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            className={`p-6 bg-[#0B0B0B]/80 border border-white/5 rounded-[24px] shadow-xl group/item relative overflow-hidden hover:border-[#3B82F6]/20 transition-all`}
                                        >
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-2 h-2 rounded-full ${b.severity === 'critical' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : b.severity === 'high' ? 'bg-blue-600' : 'bg-[#3B82F6]'}`} />
                                                    <span className="text-[12px] font-black text-white tracking-tighter uppercase italic">{b.location}</span>
                                                </div>
                                                <span className={`px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border ${b.severity === 'critical' ? 'bg-red-500/10 border-red-500/20 text-red-500 shadow-red-500/5' :
                                                        b.severity === 'high' ? 'bg-blue-600/10 border-blue-500/20 text-blue-500 shadow-orange-500/5' :
                                                            'bg-[#3B82F6]/10 border-[#3B82F6]/20 text-[#3B82F6] shadow-[#3B82F6]/5'
                                                    }`}>
                                                    {b.severity}
                                                </span>
                                            </div>
                                            <p className="text-[13px] font-medium text-[#777] leading-relaxed mb-5 italic">{b.description}</p>
                                            {b.recommendation && (
                                                <div className="flex items-start gap-3 p-4 bg-[#3B82F6]/5 border border-[#3B82F6]/10 rounded-xl group/rec hover:bg-[#3B82F6]/10 transition-all">
                                                    <Lightbulb size={14} className="text-[#3B82F6] mt-0.5 shrink-0" />
                                                    <p className="text-[11px] font-black text-[#A0A0A0] leading-snug tracking-tight uppercase group-hover/rec:text-white transition-colors">{b.recommendation}</p>
                                                </div>
                                            )}
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>

                    {/* ── RIGHT: Risk Alerts ── */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between px-2">
                            <div className="flex items-center gap-3">
                                <ShieldAlert size={14} className="text-[#EF4444]/50" />
                                <p className="text-[11px] font-black text-[#555] uppercase tracking-[0.2em]">Neural Risk Analysis</p>
                            </div>
                            {riskAlerts && riskAlerts.totalAlerts > 0 && (
                                <span className="px-3 py-1 bg-red-500/10 border border-red-500/30 rounded-full text-red-500 text-[10px] font-black animate-pulse shadow-lg shadow-red-500/5">
                                    {riskAlerts.totalAlerts} THREATS
                                </span>
                            )}
                        </div>

                        {(!sortedAlerts || sortedAlerts.length === 0) ? (
                            <div className="py-12 flex flex-col items-center justify-center text-center bg-[#0B0B0B]/50 border border-white/5 rounded-[32px] shadow-inner group/secure">
                                <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6 group-hover/secure:scale-110 transition-transform shadow-[0_0_20px_rgba(59,130,246,0.1)]">
                                    <ShieldAlert size={32} />
                                </div>
                                <span className="text-[14px] font-black text-white italic tracking-tight mb-1">Grid Integrity Secure</span>
                                <span className="text-[9px] font-black text-[#333] uppercase tracking-[0.2em]">No Strategic Disruption Indicators</span>
                            </div>
                        ) : (
                            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-3 custom-scrollbar">
                                <AnimatePresence>
                                    {sortedAlerts.map((alert, idx) => (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, x: 10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            className={`p-6 bg-[#0B0B0B]/80 border border-white/5 rounded-[24px] shadow-xl group/alert relative overflow-hidden transition-all ${alert.severity === 'critical' ? 'border-red-500/30 hover:border-red-500/50' : 'hover:border-[#3B82F6]/20'}`}
                                        >
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-red-500/[0.03] to-transparent pointer-events-none opacity-0 group-hover/alert:opacity-100 transition-opacity" />
                                            <div className="flex items-start gap-5">
                                                <div className={`w-10 h-10 rounded-xl bg-[#0B0B0B] border flex items-center justify-center shrink-0 transition-all ${alert.severity === 'critical' ? 'border-red-500/20 text-red-500' : 'border-white/5 text-[#3B82F6]'}`}>
                                                    <AlertCircle size={18} />
                                                </div>
                                                <div className="flex-1 space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <h4 className="text-[13px] font-black text-white tracking-tighter uppercase italic">{alert.title}</h4>
                                                        <ChevronRight size={14} className="text-[#222] group-hover/alert:text-[#3B82F6] transition-all group-hover/alert:translate-x-1" />
                                                    </div>
                                                    <p className="text-[11px] font-medium text-[#777] leading-relaxed italic">{alert.description}</p>
                                                    {alert.action && (
                                                        <div className="pt-2">
                                                            <div className="px-3 py-1.5 bg-[#111] border border-white/5 rounded-lg inline-flex items-center gap-2 group/action hover:border-[#3B82F6]/30 transition-all">
                                                                <Zap size={10} className="text-[#3B82F6]" />
                                                                <span className="text-[9px] font-black text-[#444] uppercase tracking-widest group-hover/action:text-white transition-colors">{alert.action}</span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3B82F6; }
            `}</style>
        </div>
    );
}
