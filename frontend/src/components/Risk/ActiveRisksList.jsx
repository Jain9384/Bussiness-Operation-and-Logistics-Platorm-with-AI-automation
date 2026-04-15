import React, { useState } from 'react';
import { Shield, ShieldAlert, AlertTriangle, Info, Check, Filter, ArrowUpDown, Calendar, Activity, ChevronRight, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRisk } from '../../contexts/RiskContext';
import AlertNotificationCard from '../Alerts/AlertNotificationCard';

const ActiveRisksList = ({ risks }) => {
    const { acknowledgeAlert, resolveRisk } = useRisk();
    const [filterSeverity, setFilterSeverity] = useState('all');
    const [filterType, setFilterType] = useState('all');
    const [sortBy, setSortBy] = useState('severity');

    const riskTypes = [...new Set(risks.map(r => r.risk_type))];

    let filteredRisks = risks;
    if (filterSeverity !== 'all') filteredRisks = filteredRisks.filter(r => r.severity === filterSeverity);
    if (filterType !== 'all') filteredRisks = filteredRisks.filter(r => r.risk_type === filterType);

    filteredRisks = [...filteredRisks].sort((a, b) => {
        if (sortBy === 'severity') {
            const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
            return (severityOrder[b.severity] || 0) - (severityOrder[a.severity] || 0);
        } else if (sortBy === 'date') {
            return new Date(b.detected_at || b.created_at) - new Date(a.detected_at || a.created_at);
        } else if (sortBy === 'score') {
            return (parseFloat(b.normalized_score || b.risk_score || 0)) - (parseFloat(a.normalized_score || a.risk_score || 0));
        }
        return 0;
    });

    const groupedRisks = {
        critical: filteredRisks.filter(r => r.severity === 'critical'),
        high: filteredRisks.filter(r => r.severity === 'high'),
        medium: filteredRisks.filter(r => r.severity === 'medium'),
        low: filteredRisks.filter(r => r.severity === 'low')
    };

    const handleAcknowledge = async (riskId) => {
        try { await acknowledgeAlert(riskId); } catch (error) { console.error('Error acknowledging risk:', error); }
    };

    const handleResolve = async (riskId) => {
        try { await resolveRisk(riskId); } catch (error) { console.error('Error resolving risk:', error); }
    };

    const formatRiskType = (type) => type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

    if (risks.length === 0) {
        return (
            <div className="py-32 flex flex-col items-center justify-center text-center bg-[#0B0B0B]/30 border border-dashed border-white/5 rounded-[40px] gap-8 group">
                <div className="w-24 h-24 rounded-[32px] bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform duration-700">
                    <Check size={48} />
                </div>
                <div className="space-y-2">
                    <h3 className="text-[18px] font-black text-white uppercase tracking-widest italic">No Active Threats</h3>
                    <p className="text-[11px] font-black text-[#222] uppercase tracking-[0.3em]">All systems report baseline stability</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-12">
            {/* ── Intelligence Filters ── */}
            <div className="bg-[#0B0B0B] border border-white/5 rounded-[32px] p-4 flex flex-wrap items-center gap-6 shadow-2xl">
                <div className="flex items-center gap-4 px-6 py-3 bg-white/[0.02] border border-white/5 rounded-2xl group focus-within:border-[#3B82F6]/30 transition-all">
                    <Shield size={16} className="text-[#333] group-focus-within:text-[#3B82F6]" />
                    <select
                        value={filterSeverity}
                        onChange={(e) => setFilterSeverity(e.target.value)}
                        className="bg-transparent text-[11px] font-black text-white uppercase tracking-widest outline-none cursor-pointer"
                    >
                        <option value="all">Global Severities</option>
                        <option value="critical">Critical Path</option>
                        <option value="high">High Velocity</option>
                        <option value="medium">Medium Variance</option>
                        <option value="low">Nominal State</option>
                    </select>
                </div>

                <div className="flex items-center gap-4 px-6 py-3 bg-white/[0.02] border border-white/5 rounded-2xl group focus-within:border-[#3B82F6]/30 transition-all">
                    <Zap size={16} className="text-[#333] group-focus-within:text-[#3B82F6]" />
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="bg-transparent text-[11px] font-black text-white uppercase tracking-widest outline-none cursor-pointer"
                    >
                        <option value="all">Global Vectors</option>
                        {riskTypes.map(type => (
                            <option key={type} value={type}>{formatRiskType(type)}</option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-4 px-6 py-3 bg-white/[0.02] border border-white/5 rounded-2xl group focus-within:border-[#3B82F6]/30 transition-all">
                    <ArrowUpDown size={16} className="text-[#333] group-focus-within:text-[#3B82F6]" />
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="bg-transparent text-[11px] font-black text-white uppercase tracking-widest outline-none cursor-pointer"
                    >
                        <option value="severity">Prioritize Severity</option>
                        <option value="date">Prioritize Recency</option>
                        <option value="score">Prioritize Score</option>
                    </select>
                </div>

                <div className="ml-auto px-6 text-[10px] font-black text-[#222] uppercase tracking-[0.2em] italic">
                    Grid Intensity: {filteredRisks.length} Vectors
                </div>
            </div>

            {/* ── Grouped Risk Streams ── */}
            <div className="space-y-16">
                {Object.entries(groupedRisks).map(([severity, groupRisks]) => (
                    groupRisks.length > 0 && (
                        <motion.div
                            key={severity}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-8"
                        >
                            <div className="flex items-center gap-6 px-4">
                                <div className={`w-3 h-3 rounded-full ${severity === 'critical' ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.5)] animate-pulse' :
                                        severity === 'high' ? 'bg-[#3B82F6] shadow-[0_0_12px_rgba(249,115,22,0.4)]' :
                                            severity === 'medium' ? 'bg-[#3B82F6] shadow-[0_0_12px_rgba(59,130,246,0.3)]' :
                                                'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                                    }`} />
                                <h3 className="text-[14px] font-black text-white uppercase tracking-[0.4em] italic leading-none">
                                    {severity} Threat Stream <span className="text-[#222] ml-4">[{groupRisks.length}]</span>
                                </h3>
                                <div className="h-px flex-1 bg-gradient-to-r from-white/5 to-transparent" />
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                {groupRisks.map((risk, idx) => (
                                    <AlertNotificationCard
                                        key={risk.risk_id}
                                        alert={risk}
                                        onAcknowledge={handleAcknowledge}
                                        onResolve={handleResolve}
                                        showActions={false}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    )
                ))}
            </div>

            {filteredRisks.length === 0 && (
                <div className="py-20 text-center text-[#222] text-[11px] font-black uppercase tracking-[0.3em] font-mono italic bg-[#0B0B0B]/20 rounded-[32px] border border-dashed border-white/5">
                    No matching threat vectors detected in current grid resolution.
                </div>
            </div>
        </div >
    );
};

export default ActiveRisksList;
