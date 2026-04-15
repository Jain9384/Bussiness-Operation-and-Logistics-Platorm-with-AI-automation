import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { io } from 'socket.io-client';
import { formatDistanceToNow } from 'date-fns';
import {
    Activity,
    ShieldAlert,
    ShieldCheck,
    Zap,
    ArrowUpRight,
    CloudRain,
    Truck,
    Map as MapIcon,
    RefreshCw,
    Clock,
    AlertTriangle,
    Eye,
    Server,
    Waves,
    Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Risk Factor Display sub-component
const RiskFactor = ({ icon: Icon, label, score, detail }) => (
    <div className="space-y-3 group/factor">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#0B0B0B] border border-white/5 flex items-center justify-center text-[#444] group-hover/factor:text-[#3B82F6] transition-all">
                    <Icon size={16} />
                </div>
                <span className="text-[10px] font-black text-[#555] uppercase tracking-widest">{label}</span>
            </div>
            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest font-mono lowercase">{detail}</span>
        </div>
        <div className="relative h-1.5 bg-[#0B0B0B] rounded-full overflow-hidden border border-white/5">
            <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, Math.max(0, score * 10))}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className={`h-full relative shadow-[0_0_10px_rgba(59,130,246,0.3)] ${score > 7 ? 'bg-red-500' : score > 3 ? 'bg-[#3B82F6]' : 'bg-emerald-500'
                    }`}
            >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
            </motion.div>
        </div>
    </div>
);

export const DeliveryRiskBadge = ({ orderId, origin, destination }) => {
    const [risk, setRisk] = useState(null);
    const [loading, setLoading] = useState(true);
    const [lastUpdate, setLastUpdate] = useState(new Date());
    const [isLive, setIsLive] = useState(false);
    const [error, setError] = useState(null);

    const fetchInitialRisk = useCallback(async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/orders/${orderId}/realtime`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                if (data.success && data.risk) {
                    setRisk(data.risk);
                    setLastUpdate(new Date());
                    setError(null);
                }
            } else {
                setError('Failed to fetch risk data');
            }
        } catch (err) {
            console.warn('Risk fetch failed:', err);
            setError('Service unavailable');
        } finally {
            setLoading(false);
        }
    }, [orderId]);

    useEffect(() => {
        fetchInitialRisk();

        const wsUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5002';
        const socket = io(wsUrl, {
            withCredentials: true,
            transports: ['websocket']
        });

        socket.on('connect', () => {
            setIsLive(true);
            socket.emit('subscribe_order', orderId);
        });

        socket.on(`risk_update:${orderId}`, (data) => {
            setRisk(data);
            setLastUpdate(new Date());
            setLoading(false);
        });

        socket.on('disconnect', () => {
            setIsLive(false);
        });

        const checkStale = setInterval(() => {
            const stale = Date.now() - lastUpdate.getTime() > 120000;
            if (stale && !loading) fetchInitialRisk();
        }, 30000);

        return () => {
            socket.disconnect();
            clearInterval(checkStale);
        };
    }, [orderId, fetchInitialRisk, lastUpdate, loading]);

    const reasonText = useMemo(() => {
        if (!risk) return '';
        const badFactors = [];
        if (risk.factors?.traffic?.score > 3) badFactors.push(risk.factors.traffic.details);
        if (risk.factors?.weather?.score > 3) badFactors.push(risk.factors.weather.details);
        if (risk.factors?.route?.score > 3) badFactors.push('Complex Route');

        if (badFactors.length > 0) {
            return `DETECTED: ${badFactors.join(', ')}. ADAPTIVE RE-ROUTING RECOMMENDED.`;
        }
        return risk.aiInsights?.length > 0
            ? risk.aiInsights.join(' ').toUpperCase()
            : "AUTONOMOUS MODEL PREDICTS NOMINAL DELIVERY OUTCOME. NO ANOMALIES DETECTED.";
    }, [risk]);

    if (loading && !risk) {
        return (
            <div className="p-10 rounded-[40px] border border-white/5 bg-[#111111] animate-pulse space-y-8">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-6">
                        <div className="w-14 h-14 rounded-2xl bg-[#0B0B0B] border border-white/5" />
                        <div className="space-y-2">
                            <div className="h-6 bg-[#0B0B0B] rounded-full w-48" />
                            <div className="h-3 bg-[#0B0B0B] rounded-full w-32" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!risk) return null;

    const configMap = {
        low: {
            color: 'emerald-500',
            bg: 'bg-emerald-500/5',
            border: 'border-emerald-500/20',
            icon: ShieldCheck
        },
        medium: {
            color: '[#3B82F6]',
            bg: 'bg-[#3B82F6]/5',
            border: 'border-[#3B82F6]/20',
            icon: Activity
        },
        high: {
            color: 'orange-500',
            bg: 'bg-blue-600/5',
            border: 'border-blue-500/20',
            icon: AlertTriangle
        },
        critical: {
            color: 'red-500',
            bg: 'bg-red-500/5',
            border: 'border-red-500/30',
            icon: ShieldAlert
        }
    };

    const config = configMap[risk.level] || configMap.low;
    const isCritical = risk.level === 'critical' || risk.level === 'high';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`relative p-10 rounded-[48px] border transition-all duration-500 overflow-hidden group shadow-2xl ${config.bg} ${config.border}`}
        >
            {/* Background Decor */}
            <div className={`absolute top-0 right-0 p-16 opacity-[0.02] pointer-events-none group-hover:scale-110 transition-transform duration-1000 text-${config.color}`}>
                <Zap size={250} />
            </div>

            {/* Live Status Layer */}
            <div className="absolute top-8 right-10 flex items-center gap-4">
                <div className="flex items-center gap-3 px-4 py-1.5 bg-[#0B0B0B]/40 rounded-full border border-white/5 shadow-inner">
                    <Server size={10} className="text-[#555]" />
                    <span className="text-[9px] font-black text-[#555] uppercase tracking-widest font-mono">X-NODE: REALTIME</span>
                </div>
                {isLive ? (
                    <div className="flex items-center gap-3">
                        <div className="relative flex h-2 w-2">
                            <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></div>
                            <div className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500/80">Stream Active</span>
                    </div>
                ) : (
                    <div className="flex items-center gap-3 text-[#3B82F6]">
                        <RefreshCw size={12} className="animate-spin" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Synchronizing...</span>
                    </div>
                )}
            </div>

            <div className="relative z-10 space-y-10">
                {/* Header Information */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                        <div className={`w-16 h-16 rounded-[28px] bg-[#0B0B0B] border-2 flex items-center justify-center shadow-2xl transition-all group-hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] border-${config.color}/20 text-${config.color}`}>
                            <config.icon size={32} className={isCritical ? 'animate-pulse' : ''} />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-[24px] font-black text-white uppercase tracking-tighter leading-none">Intelligence <span className={`text-${config.color}`}>Risk Core</span></h3>
                            <div className="flex items-center gap-3">
                                <Waves size={12} className="text-[#444]" />
                                <p className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em] italic font-mono lowercase opacity-50">Predictive Modeling Engine</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                        <div className={`px-6 py-2.5 rounded-2xl border bg-[#0B0B0B]/40 text-${config.color} border-${config.color}/20 text-[11px] font-black uppercase tracking-widest flex items-center gap-4 shadow-xl`}>
                            <div className="flex items-center gap-2">
                                <span className="opacity-40">{risk.level?.toUpperCase() || risk.risk_level}</span>
                                <span className="w-px h-3 bg-white/10" />
                                <span className="font-mono text-[14px] tracking-tighter">{risk.risk_score || risk.overallScore}/10</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Neural Insights Panel */}
                <div className="bg-[#0B0B0B]/60 rounded-[32px] p-8 border border-white/5 relative overflow-hidden group/insight">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#3B82F6]/[0.02] to-transparent pointer-events-none" />
                    <div className="text-[9px] font-black text-[#333] uppercase tracking-[0.4em] mb-4 flex items-center gap-3">
                        <Activity size={12} className="text-[#3B82F6]" />
                        Neural Signal Analysis
                    </div>
                    <p className={`text-[15px] font-black leading-relaxed italic ${(risk.risk_score || risk.overallScore) > 3 ? 'text-white' : 'text-[#777]'}`}>
                        "{reasonText}"
                    </p>

                    <div className="absolute bottom-0 right-0 p-8 opacity-[0.02] text-white">
                        <Eye size={100} />
                    </div>
                </div>

                {/* Granular Factor Grids */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    <RiskFactor
                        icon={Truck}
                        label="Traffic Logic"
                        score={risk.factors.traffic.score}
                        detail={risk.factors.traffic.details.toUpperCase()}
                    />
                    <RiskFactor
                        icon={CloudRain}
                        label="Atmosphere"
                        score={risk.factors.weather.score}
                        detail={risk.factors.weather.details.toUpperCase()}
                    />
                    <RiskFactor
                        icon={MapIcon}
                        label="Topology"
                        score={risk.factors.route.score}
                        detail={risk.factors.route.details.toUpperCase()}
                    />
                </div>

                {/* Predictive Alert Strip */}
                {risk.delayProbability > 40 && (
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-[#0B0B0B] border border-red-500/20 rounded-2xl p-5 flex items-center justify-between group/alert"
                    >
                        <div className="flex items-center gap-5">
                            <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500">
                                <Clock size={18} className="animate-pulse" />
                            </div>
                            <div className="space-y-1">
                                <div className="text-[11px] font-black text-red-500 uppercase tracking-widest">Temporal Breach Predicted</div>
                                <div className="text-[10px] font-black text-[#444] uppercase tracking-widest font-mono">{risk.delayProbability}% Probability of {risk.estimatedDelay}m Delay</div>
                            </div>
                        </div>
                        <ArrowUpRight size={20} className="text-[#222] group-hover/alert:text-red-500 transition-all group-hover/alert:translate-x-1 group-hover/alert:-translate-y-1" />
                    </motion.div>
                )}

                {/* Footer Metadata */}
                <div className="flex items-center justify-between pt-6 border-t border-white/5">
                    <div className="flex items-center gap-4 text-[9px] font-black text-[#333] uppercase tracking-widest">
                        <span>Synced {formatDistanceToNow(lastUpdate)} ago</span>
                        <span className="w-1 h-1 rounded-full bg-white/10" />
                        <span>Core: AGI-LOG-01</span>
                    </div>
                    <button
                        onClick={fetchInitialRisk}
                        disabled={loading}
                        className="flex items-center gap-3 text-[9px] font-black text-[#555] uppercase tracking-[0.2em] hover:text-[#3B82F6] transition-all disabled:opacity-20"
                    >
                        {loading ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
                        Re-Calibrate Intelligence
                    </button>
                </div>
            </div>
        </motion.div>
    );
};
