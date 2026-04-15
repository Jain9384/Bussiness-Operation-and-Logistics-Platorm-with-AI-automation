import React, { useState } from 'react';
import { Truck, Box, TrendingDown, ShoppingCart, TrendingUp, X, Shield, ShieldAlert, AlertTriangle, Info, Check, Clock, User, ChevronDown, ChevronUp, Zap, Activity, Sparkles, Layers, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import RiskSeverityBadge from './RiskSeverityBadge';

const AlertNotificationCard = ({ alert, onAcknowledge, onResolve, showActions = true }) => {
    const [expanded, setExpanded] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleAcknowledge = async () => {
        if (!onAcknowledge) return;
        setLoading(true);
        try {
            await onAcknowledge(alert.alert_id || alert.risk_id);
        } finally {
            setLoading(false);
        }
    };

    const handleResolve = async () => {
        if (!onResolve) return;
        setLoading(true);
        try {
            await onResolve(alert.alert_id || alert.risk_id);
        } finally {
            setLoading(false);
        }
    };

    const formatTimestamp = (timestamp) => {
        if (!timestamp) return 'Tactical Pulse Missing';
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Synchronized Now';
        if (diffMins < 60) return `${diffMins}m Ago`;
        if (diffHours < 24) return `${diffHours}h Ago`;
        if (diffDays < 7) return `${diffDays}d Ago`;
        return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
    };

    const getAlertIcon = (riskType) => {
        const icons = {
            delivery_delay: Truck,
            inventory_shortage: Box,
            revenue_decline: TrendingDown,
            cart_abandonment: ShoppingCart,
            unusual_orders: TrendingUp,
            cancellation_spike: X,
            default: Shield
        };
        const Icon = icons[riskType] || icons.default;
        return <Icon size={20} />;
    };

    const getSeverityColor = (severity) => {
        const colors = {
            critical: '#EF4444',
            high: '#3B82F6',
            medium: '#3B82F6',
            low: '#10B981'
        };
        return colors[severity] || colors.medium;
    };

    const severityColor = getSeverityColor(alert.severity);

    return (
        <motion.div
            layout
            className={`group/card overflow-hidden bg-[#111111] border border-white/5 rounded-[32px] hover:border-[#3B82F6]/30 transition-all duration-500 shadow-2xl relative ${expanded ? 'z-20' : 'z-10'}`}
        >
            {/* Glossy Edge Overlay */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-white/[0.015] to-transparent pointer-events-none" />

            <div
                className="px-8 py-6 cursor-pointer select-none"
                onClick={() => setExpanded(!expanded)}
            >
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-5">
                        <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl transition-all group-hover/card:scale-110"
                            style={{ backgroundColor: `${severityColor}15`, border: `1px solid ${severityColor}30`, color: severityColor }}
                        >
                            {getAlertIcon(alert.risk_type || alert.alert_type)}
                        </div>
                        <div className="space-y-1">
                            <h4 className="text-[15px] font-black text-white uppercase tracking-tight italic group-hover/card:text-[#3B82F6] transition-colors">
                                {alert.title || alert.risk_type?.replace(/_/g, ' ')}
                            </h4>
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2 text-[#333]">
                                    <Clock size={10} />
                                    <span className="text-[9px] font-black uppercase tracking-widest italic">{formatTimestamp(alert.created_at || alert.detected_at)}</span>
                                </div>
                                {alert.status && (
                                    <div className="flex items-center gap-2">
                                        <div className={`w-1 h-1 rounded-full ${alert.status === 'acknowledged' ? 'bg-blue-500' : alert.status === 'resolved' ? 'bg-emerald-500' : 'bg-[#444]'}`} />
                                        <span className={`text-[9px] font-black uppercase tracking-widest ${alert.status === 'acknowledged' ? 'text-blue-500/80' : alert.status === 'resolved' ? 'text-emerald-500/80' : 'text-[#444]'}`}>
                                            {alert.status}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <RiskSeverityBadge
                            severity={alert.severity}
                            score={parseFloat(alert.risk_score || alert.normalized_score || 0)}
                        />
                        <div className="text-[#222] group-hover/card:text-[#3B82F6] transition-colors">
                            {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <p className="text-[13px] font-medium text-[#777] leading-relaxed italic border-l-2 border-white/[0.03] pl-6 group-hover/card:text-white/80 transition-colors">
                        {alert.message || alert.description || 'Global operational anomaly detected in current thread pulse.'}
                    </p>

                    <AnimatePresence>
                        {expanded && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden pt-4"
                            >
                                <div className="space-y-6">
                                    {alert.risk_factors && (
                                        <div className="space-y-3 p-5 bg-[#0B0B0B] border border-white/5 rounded-2xl shadow-inner relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-4 opacity-[0.02] text-[#3B82F6]">
                                                <Layers size={32} />
                                            </div>
                                            <h5 className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em] italic mb-4">Neural Factors Analysis</h5>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {Object.entries(alert.risk_factors).map(([key, value]) => (
                                                    <div key={key} className="flex items-center justify-between p-3 bg-white/[0.01] border border-white/[0.02] rounded-xl group/factor">
                                                        <span className="text-[9px] font-black text-[#333] uppercase tracking-widest italic group-hover/factor:text-[#555] transition-colors truncate pr-4">
                                                            {key.replace(/_/g, ' ')}
                                                        </span>
                                                        <span className="text-[10px] font-black text-white/60 uppercase tracking-widest font-mono italic">
                                                            {typeof value === 'boolean' ? (value ? 'ACTIVE' : 'NOMINAL') : JSON.stringify(value)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {showActions && (
                                        <div className="flex items-center gap-4 pt-4 border-t border-white/[0.03]">
                                            {alert.status !== 'acknowledged' && alert.status !== 'resolved' && (
                                                <button
                                                    className="flex-1 py-4 bg-[#111111] border border-white/5 rounded-2xl text-[11px] font-black text-white hover:text-blue-400 hover:border-blue-400/30 transition-all uppercase tracking-[0.3em] flex items-center justify-center gap-3 active:scale-95 group/btn"
                                                    onClick={(e) => { e.stopPropagation(); handleAcknowledge(); }}
                                                    disabled={loading}
                                                >
                                                    <Zap size={14} className="text-[#333] group-hover/btn:text-blue-400 animate-pulse" />
                                                    {loading ? 'CALIBRATING...' : 'Acknowledge Signal'}
                                                </button>
                                            )}

                                            {alert.status !== 'resolved' && (
                                                <button
                                                    className="flex-1 py-4 bg-[#3B82F6] border border-[#3B82F6]/20 rounded-2xl text-[11px] font-black text-[#0B0B0B] hover:shadow-[0_10px_30px_rgba(59,130,246,0.3)] transition-all uppercase tracking-[0.3em] flex items-center justify-center gap-3 active:scale-95 group/btn"
                                                    onClick={(e) => { e.stopPropagation(); handleResolve(); }}
                                                    disabled={loading}
                                                >
                                                    <Target size={14} className="group-hover/btn:scale-125 transition-transform" />
                                                    {loading ? 'STABILIZING...' : 'Resolve Vector'}
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Bottom Data Strip */}
            <div className="px-8 py-3 bg-[#0B0B0B]/40 border-t border-white/[0.03] flex items-center justify-between opacity-40 group-hover/card:opacity-100 transition-opacity">
                <div className="flex items-center gap-4">
                    <span className="text-[8px] font-black text-[#222] uppercase tracking-[0.5em] font-mono italic">Protocol: Secure-WS</span>
                </div>
                {alert.escalation_level > 0 && (
                    <div className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-red-500 animate-ping" />
                        <span className="text-[8px] font-black text-red-500/80 uppercase tracking-widest font-mono italic">Escalation Rank: L{alert.escalation_level}</span>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default AlertNotificationCard;
