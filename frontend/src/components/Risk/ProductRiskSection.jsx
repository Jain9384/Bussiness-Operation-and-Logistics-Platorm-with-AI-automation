import React from 'react';
import { Box, Package, TrendingUp, ShieldAlert, AlertTriangle, Check, ArrowUpRight, DollarSign, Database, ChevronRight, Activity, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ProductRiskSection = ({ productRisks = [], onViewAll }) => {
    const getRiskLevelDetails = (level) => {
        const levels = {
            critical: { color: '#EF4444', label: 'CRITICAL', icon: ShieldAlert },
            high: { color: '#3B82F6', label: 'HIGH EXPOSURE', icon: AlertTriangle },
            medium: { color: '#3B82F6', label: 'MODERATE', icon: Activity },
            low: { color: '#10B981', label: 'NOMINAL', icon: Check }
        };
        return levels[level] || levels.medium;
    };

    const topRisks = [...productRisks]
        .sort((a, b) => (b.overall_risk_score || 0) - (a.overall_risk_score || 0))
        .slice(0, 5);

    if (productRisks.length === 0) {
        return (
            <div className="py-24 flex flex-col items-center justify-center text-center bg-[#0B0B0B]/30 border border-dashed border-white/5 rounded-[40px] gap-8 group">
                <div className="w-20 h-20 rounded-[32px] bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform duration-700">
                    <Package size={40} />
                </div>
                <div className="space-y-2">
                    <h3 className="text-[16px] font-black text-white uppercase tracking-widest italic">Asset Catalog Secure</h3>
                    <p className="text-[10px] font-black text-[#222] uppercase tracking-[0.3em]">No product-specific threat vectors detected</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* ── Section Header ── */}
            <div className="flex items-center justify-between px-4">
                <div className="flex items-center gap-4">
                    <div className="w-1.5 h-6 bg-[#3B82F6] rounded-full" />
                    <div>
                        <h3 className="text-[16px] font-black text-white uppercase tracking-tighter">High-Priority Asset Risks</h3>
                        <p className="text-[9px] font-black text-[#333] uppercase tracking-[0.2em] italic">Top 5 Critical Vulnerabilities</p>
                    </div>
                </div>
                {onViewAll && (
                    <button
                        onClick={onViewAll}
                        className="group flex items-center gap-4 px-6 py-3 bg-[#111111] border border-white/5 rounded-2xl hover:border-[#3B82F6]/40 transition-all active:scale-95"
                    >
                        <span className="text-[11px] font-black text-white/60 uppercase tracking-widest italic group-hover:text-white transition-colors">Global Registry ({productRisks.length})</span>
                        <ChevronRight size={14} className="text-[#333] group-hover:text-[#3B82F6] transition-colors" />
                    </button>
                )}
            </div>

            {/* ── Asset Risk Cards ── */}
            <div className="space-y-6">
                <AnimatePresence>
                    {topRisks.map((risk, index) => {
                        const details = getRiskLevelDetails(risk.risk_level);
                        const StatusIcon = details.icon;

                        return (
                            <motion.div
                                key={risk.id || index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-[#111111] border border-white/5 rounded-[32px] p-8 hover:border-[#3B82F6]/30 transition-all group relative overflow-hidden shadow-2xl active:scale-[0.99] cursor-pointer"
                            >
                                <div className="absolute top-0 right-0 p-8 opacity-[0.015] text-[#3B82F6] group-hover:scale-110 transition-transform duration-1000">
                                    <Package size={100} />
                                </div>

                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-8">
                                    <div className="flex items-center gap-6">
                                        <div className="w-14 h-14 rounded-2xl bg-[#0B0B0B] border border-white/5 flex items-center justify-center text-[#444] group-hover:text-[#3B82F6] transition-colors shadow-xl">
                                            <Box size={24} />
                                        </div>
                                        <div>
                                            <h4 className="text-[18px] font-black text-white tracking-tight italic group-hover:text-[#3B82F6] transition-colors leading-none mb-2">
                                                {risk.product?.product_name || 'Standardized Asset'}
                                            </h4>
                                            <div className="flex items-center gap-3">
                                                <Database size={10} className="text-[#222]" />
                                                <span className="text-[10px] font-black text-[#222] uppercase tracking-[0.3em] font-mono italic">SKU-HASH: {risk.product?.sku || 'X000-LOG'}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div
                                        className="flex items-center gap-3 px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] italic border shadow-lg"
                                        style={{ backgroundColor: `${details.color}10`, borderColor: `${details.color}30`, color: details.color }}
                                    >
                                        <StatusIcon size={14} className={risk.risk_level === 'critical' ? 'animate-pulse' : ''} />
                                        {details.label}
                                    </div>
                                </div>

                                {/* Metrics Breakdown */}
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 py-8 border-y border-white/[0.03] mb-8 relative z-10">
                                    <div className="space-y-1">
                                        <div className="text-[9px] font-black text-[#333] uppercase tracking-widest italic">Global Risk Score</div>
                                        <div className="text-3xl font-black italic text-white tracking-tighter">
                                            {Number(risk.overall_risk_score || 0).toFixed(1)}<span className="text-[#222] text-[14px]">/10.0</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col justify-center gap-2 border-l border-white/[0.03] pl-6">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[9px] font-black text-[#222] uppercase tracking-widest">Stock Vector</span>
                                            <span className="text-[11px] font-black text-white italic">{Number(risk.stock_risk_score || 0).toFixed(1)}</span>
                                        </div>
                                        <div className="h-1 bg-white/[0.03] rounded-full overflow-hidden">
                                            <div className="h-full bg-[#3B82F6]/30 rounded-full transition-all duration-1000" style={{ width: `${(risk.stock_risk_score || 0) * 10}%` }} />
                                        </div>
                                    </div>
                                    <div className="flex flex-col justify-center gap-2 border-l border-white/[0.03] pl-6">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[9px] font-black text-[#222] uppercase tracking-widest">Order Vector</span>
                                            <span className="text-[11px] font-black text-white italic">{Number(risk.order_risk_score || 0).toFixed(1)}</span>
                                        </div>
                                        <div className="h-1 bg-white/[0.03] rounded-full overflow-hidden">
                                            <div className="h-full bg-blue-500/30 rounded-full transition-all duration-1000" style={{ width: `${(risk.order_risk_score || 0) * 10}%` }} />
                                        </div>
                                    </div>
                                    <div className="flex flex-col justify-center gap-2 border-l border-white/[0.03] pl-6">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[9px] font-black text-[#222] uppercase tracking-widest">Fiscal Vector</span>
                                            <span className="text-[11px] font-black text-white italic">{Number(risk.revenue_risk_score || 0).toFixed(1)}</span>
                                        </div>
                                        <div className="h-1 bg-white/[0.03] rounded-full overflow-hidden">
                                            <div className="h-full bg-emerald-500/30 rounded-full transition-all duration-1000" style={{ width: `${(risk.revenue_risk_score || 0) * 10}%` }} />
                                        </div>
                                    </div>
                                </div>

                                {risk.recommendations && risk.recommendations.length > 0 && (
                                    <div className="flex items-center gap-4 px-6 py-4 bg-[#3B82F6]/5 border border-[#3B82F6]/10 rounded-2xl group/rec relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-r from-[#3B82F6]/5 to-transparent opacity-0 group-hover/rec:opacity-100 transition-opacity" />
                                        <Zap size={14} className="text-[#3B82F6] animate-pulse" />
                                        <span className="text-[11px] font-medium text-[#A0A0A0] leading-relaxed italic relative z-10">
                                            AI-Directive: {risk.recommendations[0]}
                                        </span>
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default ProductRiskSection;
