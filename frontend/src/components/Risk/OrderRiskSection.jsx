import React from 'react';
import { ShoppingBag, Truck, TrendingUp, X, AlertTriangle, Clock, User, ArrowUpDown, Filter, ChevronRight, Zap, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const OrderRiskSection = ({ orderRisks = [] }) => {
    const [filterSeverity, setFilterSeverity] = React.useState('all');
    const [sortBy, setSortBy] = React.useState('date_desc');

    const getSeverityDetails = (severity) => {
        const details = {
            critical: { color: '#EF4444', label: 'CRITICAL' },
            high: { color: '#3B82F6', label: 'HIGH' },
            medium: { color: '#3B82F6', label: 'MEDIUM' },
            low: { color: '#10B981', label: 'LOW' }
        };
        return details[severity] || details.medium;
    };

    const processedRisks = React.useMemo(() => {
        let result = [...orderRisks];
        if (filterSeverity !== 'all') result = result.filter(r => r.severity === filterSeverity);
        result.sort((a, b) => {
            if (sortBy === 'date_desc') return new Date(b.detected_at) - new Date(a.detected_at);
            if (sortBy === 'date_asc') return new Date(a.detected_at) - new Date(b.detected_at);
            if (sortBy === 'score_desc') return b.normalized_score - a.normalized_score;
            if (sortBy === 'score_asc') return a.normalized_score - b.normalized_score;
            return 0;
        });
        return result;
    }, [orderRisks, filterSeverity, sortBy]);

    if (orderRisks.length === 0) {
        return (
            <div className="py-24 flex flex-col items-center justify-center text-center bg-[#0B0B0B]/30 border border-dashed border-white/5 rounded-[40px] gap-8 group">
                <div className="w-20 h-20 rounded-[32px] bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform duration-700">
                    <Check size={40} />
                </div>
                <div className="space-y-2">
                    <h3 className="text-[16px] font-black text-white uppercase tracking-widest italic">Order Stream Nominal</h3>
                    <p className="text-[10px] font-black text-[#222] uppercase tracking-[0.3em]">No anomalous logistics patterns detected</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* ── Section Controls ── */}
            <div className="bg-[#0B0B0B] border border-white/5 rounded-[32px] p-4 flex flex-wrap items-center gap-6 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-[0.02] text-[#3B82F6] pointer-events-none">
                    <ShoppingBag size={80} />
                </div>

                <div className="flex items-center gap-4 px-6 py-3 bg-white/[0.02] border border-white/5 rounded-2xl group focus-within:border-[#3B82F6]/30 transition-all">
                    <Filter size={16} className="text-[#333]" />
                    <select
                        value={filterSeverity}
                        onChange={(e) => setFilterSeverity(e.target.value)}
                        className="bg-transparent text-[11px] font-black text-white uppercase tracking-widest outline-none cursor-pointer"
                    >
                        <option value="all">Global Severities</option>
                        <option value="critical">Critical Only</option>
                        <option value="high">High Only</option>
                        <option value="medium">Medium Only</option>
                        <option value="low">Low Only</option>
                    </select>
                </div>

                <div className="flex items-center gap-4 px-6 py-3 bg-white/[0.02] border border-white/5 rounded-2xl group focus-within:border-[#3B82F6]/30 transition-all">
                    <ArrowUpDown size={16} className="text-[#333]" />
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="bg-transparent text-[11px] font-black text-white uppercase tracking-widest outline-none cursor-pointer"
                    >
                        <option value="date_desc">Newest First</option>
                        <option value="date_asc">Oldest First</option>
                        <option value="score_desc">Highest Score</option>
                        <option value="score_asc">Lowest Score</option>
                    </select>
                </div>

                <div className="ml-auto px-6 text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.2em] italic">
                    {processedRisks.length} Vectors Tracking
                </div>
            </div>

            {/* ── Logic Trace Grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AnimatePresence mode="popLayout">
                    {processedRisks.map((risk, index) => {
                        const details = getSeverityDetails(risk.severity);
                        const riskFactors = risk.risk_factors || {};

                        return (
                            <motion.div
                                key={risk.risk_id || index}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ delay: index * 0.05 }}
                                className="bg-[#111111] border border-white/5 rounded-[32px] p-8 hover:border-[#3B82F6]/30 transition-all group relative overflow-hidden shadow-2xl active:scale-[0.98] cursor-pointer"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-white/[0.01] to-transparent pointer-events-none" />

                                <div className="flex justify-between items-start mb-6">
                                    <div className="space-y-1.5">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-xl bg-white/[0.03] border border-white/5 text-[#444] group-hover:text-[#3B82F6] transition-colors`}>
                                                {risk.risk_type === 'delivery_delay' ? <Truck size={16} /> :
                                                    risk.risk_type === 'unusual_orders' ? <TrendingUp size={16} /> :
                                                        risk.risk_type === 'cancellation_spike' ? <X size={16} /> :
                                                            <ShoppingBag size={16} />}
                                            </div>
                                            <h4 className="text-[14px] font-black text-white uppercase tracking-tight italic group-hover:text-[#3B82F6] transition-colors">
                                                {formatRiskType(risk.risk_type)}
                                            </h4>
                                        </div>
                                        {risk.reference_id && (
                                            <div className="text-[9px] font-black text-[#222] uppercase tracking-[0.3em] font-mono ml-1">Asset Hash: #{risk.reference_id}</div>
                                        )}
                                    </div>
                                    <div
                                        className="px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border shadow-lg"
                                        style={{ backgroundColor: `${details.color}10`, borderColor: `${details.color}30`, color: details.color }}
                                    >
                                        {details.label}
                                    </div>
                                </div>

                                <p className="text-[13px] font-medium text-[#777] leading-relaxed italic mb-8 border-l-2 border-white/[0.03] pl-6 selection:bg-[#3B82F6]/30">
                                    {risk.risk_type === 'delivery_delay'
                                        ? `Protocol alert: Order #${risk.reference_id} experiencing temporal drift of ${riskFactors.days_delayed || '?'} tactical units.`
                                        : risk.risk_type === 'unusual_orders'
                                            ? `Anomalous acquisition velocity detected. Vector Z-Score reaching ${riskFactors.z_score}.`
                                            : risk.risk_type === 'cancellation_spike'
                                                ? `High-frequency termination event: ${riskFactors.cancellation_rate}% variance detected across ${riskFactors.total_orders_24h} cycles.`
                                                : risk.risk_type === 'high_risk_order'
                                                    ? `Strategic risk score ${risk.normalized_score}/10. Priority factors: ${Object.keys(riskFactors).filter(f => riskFactors[f] === true).join(', ') || 'Global Variance'}.`
                                                    : 'Unspecified operational anomaly detected in current thread.'
                                    }
                                </p>

                                <div className="flex items-center justify-between pt-6 border-t border-white/[0.03]">
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-2 text-[#333] group-hover:text-[#555] transition-colors">
                                            <Clock size={12} />
                                            <span className="text-[9px] font-black uppercase font-mono italic">{new Date(risk.detected_at).toLocaleTimeString([], { hour12: false })}</span>
                                        </div>
                                        {risk.user_id && (
                                            <div className="flex items-center gap-2 text-[#333] group-hover:text-[#555] transition-colors">
                                                <User size={12} />
                                                <span className="text-[9px] font-black uppercase font-mono italic">UID: {risk.user_id}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-[10px] font-black text-[#222] uppercase tracking-widest font-mono italic">
                                        Score: <span className="text-white">{Number(risk.normalized_score || 0).toFixed(1)}</span>/10
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </div>
    );
};

const formatRiskType = (type) => type?.replace(/_/g, ' ').toUpperCase() || 'ANOMALY';

export default OrderRiskSection;
