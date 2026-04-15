import React from 'react';
import { Activity, Clock, AlertTriangle, Box, Truck, TrendingDown, TrendingUp, Check, Shield, Layers, ChevronRight, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const RiskTimeline = ({ history }) => {
    if (!history || history.length === 0) {
        return (
            <div className="py-24 flex flex-col items-center justify-center text-center bg-[#0B0B0B]/30 border border-dashed border-white/5 rounded-[40px] gap-8 group">
                <div className="w-20 h-20 rounded-[32px] bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform duration-700">
                    <Shield size={40} />
                </div>
                <div className="space-y-2">
                    <h3 className="text-[16px] font-black text-white uppercase tracking-widest italic">Temporal Baseline Flat</h3>
                    <p className="text-[10px] font-black text-[#222] uppercase tracking-[0.3em]">No historical risk logs found in current sector</p>
                </div>
            </div>
        );
    }

    const groupedByDate = history.reduce((acc, risk) => {
        const date = new Date(risk.detected_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
        if (!acc[date]) acc[date] = [];
        acc[date].push(risk);
        return acc;
    }, {});

    const getRiskTypeIcon = (type) => {
        const icons = {
            delivery_delay: Truck,
            inventory_shortage: Box,
            revenue_decline: TrendingDown,
            cart_abandonment: TrendingUp,
            unusual_orders: Activity,
            default: AlertTriangle
        };
        const Icon = icons[type] || icons.default;
        return <Icon size={14} />;
    };

    const getStatusDetails = (status) => {
        const details = {
            active: { color: '#EF4444', label: 'ACTIVE' },
            acknowledged: { color: '#3B82F6', label: 'ACKNOWLEDGED' },
            resolved: { color: '#10B981', label: 'STABILIZED' }
        };
        return details[status] || { color: '#444', label: 'UNKNOWN' };
    };

    return (
        <div className="space-y-12">
            {/* ── Timeline Track ── */}
            <div className="relative">
                {/* Vertical Spine */}
                <div className="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/5 to-transparent" />

                <div className="space-y-20">
                    {Object.entries(groupedByDate).sort((a, b) => new Date(b[0]) - new Date(a[0])).map(([date, risks], dayIdx) => (
                        <div key={date} className="relative">
                            {/* Date Marker */}
                            <div className="flex items-center gap-6 mb-10 relative z-10">
                                <div className="w-16 h-16 rounded-2xl bg-[#0B0B0B] border border-white/10 flex flex-col items-center justify-center shadow-2xl group/date hover:border-[#3B82F6]/30 transition-all">
                                    <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-tighter leading-none">{date.split(' ')[0]}</span>
                                    <span className="text-[14px] font-black text-white uppercase tracking-tighter leading-none mt-1">{date.split(' ')[1].replace(',', '')}</span>
                                </div>
                                <div className="space-y-0.5">
                                    <h4 className="text-[11px] font-black text-[#444] uppercase tracking-[0.4em] italic">{date}</h4>
                                    <p className="text-[9px] font-black text-[#222] uppercase tracking-widest">{risks.length} Logged Events</p>
                                </div>
                            </div>

                            {/* Event Stream */}
                            <div className="ml-24 space-y-6">
                                {risks.map((risk, idx) => {
                                    const status = getStatusDetails(risk.status);
                                    return (
                                        <motion.div
                                            key={risk.risk_id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            className="bg-[#111111] border border-white/5 rounded-[28px] p-6 hover:border-[#3B82F6]/30 transition-all group relative overflow-hidden active:scale-[0.98] cursor-pointer"
                                        >
                                            <div className="absolute top-0 right-0 p-4 opacity-[0.01] text-white">
                                                <Activity size={48} />
                                            </div>

                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-9 h-9 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-center text-[#444] group-hover:text-[#3B82F6] transition-colors">
                                                        {getRiskTypeIcon(risk.risk_type)}
                                                    </div>
                                                    <div>
                                                        <h5 className="text-[12px] font-black text-white uppercase tracking-tight italic group-hover:text-[#3B82F6] transition-colors">
                                                            {risk.risk_type?.replace(/_/g, ' ')}
                                                        </h5>
                                                        <div className="text-[8px] font-black text-[#222] uppercase tracking-[0.3em] font-mono mt-0.5">
                                                            PULSE: {new Date(risk.detected_at).toLocaleTimeString([], { hour12: false })}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="text-right">
                                                        <div className="text-[9px] font-black text-[#222] uppercase tracking-widest leading-none">Score</div>
                                                        <div className="text-[13px] font-black text-white italic tracking-tighter mt-1">{risk.normalized_score}<span className="text-[#222] text-[10px]"> /10</span></div>
                                                    </div>
                                                    <div
                                                        className="px-3 py-1.5 rounded-xl text-[8px] font-black uppercase tracking-widest border"
                                                        style={{ backgroundColor: `${status.color}10`, borderColor: `${status.color}20`, color: status.color }}
                                                    >
                                                        {status.label}
                                                    </div>
                                                </div>
                                            </div>

                                            {risk.resolved_at && (
                                                <div className="mt-4 pt-4 border-t border-white/[0.03] flex items-center gap-3">
                                                    <Check size={10} className="text-emerald-500" />
                                                    <span className="text-[9px] font-black text-[#333] uppercase tracking-widest italic leading-none">
                                                        Resolution Sequence Completed: {new Date(risk.resolved_at).toLocaleTimeString([], { hour12: false })}
                                                    </span>
                                                </div>
                                            )}
                                        </motion.div>
                                    );
                                })}
                            </div>

                            {/* Connector Line Dot */}
                            <div className="absolute left-8 top-8 w-2 h-2 rounded-full bg-[#222] border border-[#333] -translate-x-1/2 group-hover/date:bg-[#3B82F6] transition-colors z-20" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Tactical Footer */}
            <div className="flex items-center justify-between px-10 py-8 bg-[#0B0B0B] border border-white/5 rounded-[40px] opacity-40 hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-4">
                    <Target size={16} className="text-[#3B82F6]" />
                    <span className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em] italic">Sector Risk Audit: Archive Node active</span>
                </div>
                <div className="text-[9px] font-black text-[#222] uppercase tracking-widest italic">
                    Grid Depth: 7 Tactical Cycles
                </div>
            </div>
        </div>
    );
};

export default RiskTimeline;
