import React from 'react';
import { TrendingUp, TrendingDown, Activity, Zap, Target, Shield, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { motion } from 'framer-motion';

const KPICard = ({ title, value, trend, icon, variant = 'blue' }) => {
    const getVariantDetails = (v) => {
        const variants = {
            blue: { color: '#3B82F6', shadow: 'rgba(59, 130, 246, 0.2)' },
            purple: { color: '#8B5CF6', shadow: 'rgba(139, 92, 246, 0.2)' },
            yellow: { color: '#3B82F6', shadow: 'rgba(198, 167, 94, 0.2)' },
            red: { color: '#EF4444', shadow: 'rgba(239, 68, 68, 0.2)' }
        };
        return variants[v] || variants.blue;
    };

    const details = getVariantDetails(variant);
    const TrendIcon = trend >= 0 ? TrendingUp : TrendingDown;
    const FlowIcon = trend >= 0 ? ArrowUpRight : ArrowDownRight;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="group relative bg-[#111111] border border-white/5 rounded-[32px] p-4 hover:border-white/10 transition-all shadow-2xl overflow-hidden active:scale-[0.98] cursor-pointer"
        >
            {/* Visual Glow Layer */}
            <div
                className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-white/[0.01] opacity-0 group-hover:opacity-100 transition-opacity duration-1000"
            />

            <div className="flex justify-between items-start relative z-10">
                <div className="space-y-2">
                    <div className="flex items-center gap-4">
                        <div
                            className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-xl transition-all group-hover:scale-110"
                            style={{ backgroundColor: `${details.color}10`, border: `1px solid ${details.color}20`, color: details.color }}
                        >
                            <Target size={20} className={variant === 'yellow' ? 'animate-pulse' : ''} />
                        </div>
                        <div className="space-y-0.5">
                            <h4 className="text-[11px] font-black text-[#333] uppercase tracking-[0.4em] italic leading-none group-hover:text-[#444] transition-colors">
                                {title}
                            </h4>
                            <div className="text-[9px] font-black text-[#222] uppercase tracking-widest font-mono italic">Sector: Tactical Ops</div>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <div className="text-[24px] font-black text-white italic tracking-tighter group-hover:text-white transition-colors leading-none">
                            {value}
                        </div>
                        <div className="flex items-center gap-2">
                            <div className={`w-1 h-1 rounded-full ${trend >= 0 ? 'bg-emerald-500' : 'bg-red-500'} animate-pulse`} />
                            <span className="text-[9px] font-black text-[#222] uppercase tracking-[0.2em] italic">Real-Time Drift Analysis</span>
                        </div>
                    </div>
                </div>

                <div className="text-right space-y-4">
                    <div
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-lg"
                        style={{ backgroundColor: `${trend >= 0 ? '#10B981' : '#EF4444'}10`, borderColor: `${trend >= 0 ? '#10B981' : '#EF4444'}30`, color: trend >= 0 ? '#10B981' : '#EF4444' }}
                    >
                        <TrendIcon size={12} />
                        {trend > 0 ? '+' : ''}{trend}%
                    </div>

                    <div className="h-[40px] w-[80px] opacity-20 group-hover:opacity-40 transition-opacity duration-1000">
                        {/* Abstract Sparkline */}
                        <svg viewBox="0 0 100 40" className="w-full h-full fill-none" stroke={details.color} strokeWidth="3" strokeLinecap="round">
                            <path d={trend >= 0 ? "M0 35 Q 25 35 40 15 T 100 5" : "M0 5 Q 30 5 50 25 T 100 35"} />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Bottom Status Edge */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/[0.03] to-transparent" />
        </motion.div>
    );
};

export default KPICard;
