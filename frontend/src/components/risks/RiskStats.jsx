import React from 'react';
import { ShieldAlert, AlertOctagon, Zap, Target, TrendingUp, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';

export const RiskStats = ({ stats }) => {
    if (!stats) return null;

    const statCards = [
        {
            title: 'Neural Risk Index',
            value: `${(stats.overall_risk_score || 0).toFixed(1)}`,
            subValue: '/ 10.0',
            change: stats.overall_change_percent,
            icon: ShieldAlert,
            color: '#3B82F6'
        },
        {
            title: 'Active Threats',
            value: stats.active_risks,
            subValue: 'Live Nodes',
            change: stats.active_change_percent,
            icon: Target,
            color: '#3B82F6'
        },
        {
            title: 'Critical Breaches',
            value: stats.critical_alerts,
            subValue: 'Action Req',
            change: stats.critical_change_percent,
            icon: AlertOctagon,
            color: '#EF4444'
        },
        {
            title: 'Neural Anomalies',
            value: stats.predictive_alerts_24h,
            subValue: 'Last 24h',
            change: 0,
            icon: Zap,
            color: '#A855F7'
        }
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statCards.map((card, idx) => (
                <motion.div
                    key={idx}
                    whileHover={{ translateY: -4 }}
                    className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] p-8 shadow-xl relative overflow-hidden group transition-all"
                >
                    <div className="flex items-center justify-between mb-6 relative z-10">
                        <div className="w-12 h-12 rounded-full bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6] group-hover:bg-[#3B82F6] group-hover:text-black transition-all">
                            <card.icon size={20} />
                        </div>
                        {card.change !== 0 ? (
                            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${card.change > 0 ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'}`}>
                                {card.change > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                {Math.abs(card.change)}%
                            </div>
                        ) : (
                            <div className="text-[10px] font-bold text-[#444] uppercase tracking-widest px-3 py-1 rounded-full border border-white/5 bg-white/5">Stable</div>
                        )}
                    </div>

                    <div className="relative z-10">
                        <div className="text-[11px] font-semibold text-[#A0A0A0] uppercase tracking-widest mb-1">{card.title}</div>
                        <div className="flex items-baseline gap-2">
                            <div className="text-[32px] font-bold text-white tracking-tight" style={{ color: (idx === 2 && card.value > 0) ? '#EF4444' : 'inherit' }}>
                                {card.value}
                            </div>
                            <div className="text-[12px] font-medium text-[#666] uppercase tracking-widest">{card.subValue}</div>
                        </div>
                    </div>

                    <div className="h-1 bg-[#0F0F0F] rounded-full overflow-hidden mt-6 relative z-10">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: idx === 0 ? `${(card.value * 10)}%` : idx === 2 && card.value > 0 ? '100%' : '35%' }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                            className="h-full"
                            style={{ backgroundColor: card.color, opacity: 0.6 }}
                        />
                    </div>
                </motion.div>
            ))}
        </div>
    );
};
