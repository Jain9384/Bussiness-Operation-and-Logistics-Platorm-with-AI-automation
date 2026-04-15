import React, { useState, useEffect, useCallback } from 'react';
import { unifiedRisksApi as riskAPI } from '../../services/unifiedRisksApi';
import { RiskStats } from './RiskStats';
import { RiskGauge } from './RiskGauge';
import { RiskTrendChart } from './RiskTrendChart';
import { RiskTabs } from './RiskTabs';
import { RiskCard } from './RiskCard';
import { ShieldAlert, RefreshCcw, Activity, ShieldCheck, Search, Filter, Command } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function RiskDetection() {
    const [risks, setRisks] = useState([]);
    const [stats, setStats] = useState(null);
    const [timeline, setTimeline] = useState([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [activeTab, setActiveTab] = useState('all');

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const [risksRes, statsRes, timelineRes] = await Promise.all([
                riskAPI.getRisks({ category: activeTab === 'all' ? '' : activeTab, status: 'active' }),
                riskAPI.getDashboardStats(),
                riskAPI.getTimeline()
            ]);
            setRisks(risksRes.data || []);
            setStats(statsRes.data || null);
            setTimeline(timelineRes.data || []);
        } catch (err) {
            console.error('Error fetching risk data:', err);
        } finally {
            setLoading(false);
        }
    }, [activeTab]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSync = async () => {
        setSyncing(true);
        try {
            await riskAPI.triggerCollection();
            await fetchData();
        } catch (err) {
            console.error('Sync failed:', err);
        } finally {
            setSyncing(false);
        }
    };

    const handleMitigate = async (riskId, action) => {
        try {
            await riskAPI.applyMitigation(riskId, { action });
            fetchData();
        } catch (err) {
            console.error('Mitigation failed:', err);
        }
    };

    return (
        <div className="space-y-10 animate-in fade-in duration-700 font-['Poppins']">
            {/* ── Header Section ── */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/[0.05]">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6]">
                        <ShieldAlert size={24} />
                    </div>
                    <div>
                        <h1 className="text-[28px] font-semibold text-white mb-1">Risk Intelligence</h1>
                        <p className="text-[14px] text-[#A0A0A0]">Predictive threat assessment and autonomous mitigation</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 px-4 py-2 bg-[#1A1A1A] border border-white/[0.05] rounded-[12px]">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981] animate-pulse" />
                        <span className="text-[11px] font-bold text-[#A0A0A0] uppercase tracking-widest">Neural Watchdog Active</span>
                    </div>
                    <button
                        onClick={handleSync}
                        disabled={syncing}
                        className="h-11 px-6 bg-[#3B82F6] text-black rounded-[12px] font-semibold text-[13px] flex items-center gap-2 hover:bg-[#3B82F6] transition-all disabled:opacity-50 shadow-lg shadow-[#3B82F6]/10"
                    >
                        <RefreshCcw size={16} className={syncing ? 'animate-spin' : ''} />
                        Sync Intel
                    </button>
                </div>
            </header>

            {/* ── Critical Layer ── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
                <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] p-8 shadow-xl">
                    <RiskGauge score={stats?.overall_risk_score || 0} />
                </div>
                <div className="md:col-span-2 bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] p-8 shadow-xl">
                    <RiskTrendChart timelineData={timeline} />
                </div>
            </div>

            {/* ── Global KPI Layer ── */}
            <RiskStats stats={stats} />

            {/* ── Operational Matrix ── */}
            <div className="space-y-8">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-6 bg-[#1A1A1A] border border-white/[0.05] p-2 rounded-[18px] shadow-xl">
                    <div className="flex gap-2">
                        {['all', 'operational', 'supply_chain', 'financial', 'external'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-5 py-2.5 rounded-[12px] text-[12px] font-semibold transition-all ${activeTab === tab ? 'bg-[#3B82F6] text-black shadow-lg shadow-[#3B82F6]/10' : 'text-[#A0A0A0] hover:text-white'}`}
                            >
                                {tab.replace('_', ' ').charAt(0).toUpperCase() + tab.replace('_', ' ').slice(1)}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-3 px-4 w-full lg:w-auto">
                        <div className="relative flex-1 lg:w-64">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0]" size={16} />
                            <input
                                type="text"
                                placeholder="Filter threats..."
                                className="w-full bg-[#0F0F0F] border border-white/[0.05] rounded-[10px] pl-11 pr-4 py-2.5 text-[13px] text-white outline-none focus:border-[#3B82F6]/30 transition-all"
                            />
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="h-[400px] flex items-center justify-center bg-[#1A1A1A] border border-white/[0.05] rounded-[18px]">
                        <div className="w-10 h-10 border-2 border-[#3B82F6]/20 border-t-[#3B82F6] rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <AnimatePresence>
                            {risks.length > 0 ? (
                                risks.map((risk, idx) => (
                                    <motion.div
                                        key={risk.risk_id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                    >
                                        <RiskCard risk={risk} onMitigate={handleMitigate} />
                                    </motion.div>
                                ))
                            ) : (
                                <div className="col-span-full h-[300px] flex flex-col items-center justify-center bg-[#1A1A1A] border border-dashed border-white/[0.1] rounded-[18px] text-center p-12">
                                    <div className="w-16 h-16 rounded-full bg-[#0F0F0F] border border-white/[0.05] flex items-center justify-center text-emerald-500 mb-4">
                                        <ShieldCheck size={32} />
                                    </div>
                                    <h4 className="text-white text-[18px] font-semibold mb-1">Sector Secure</h4>
                                    <p className="text-[#A0A0A0] text-[13px] font-medium max-w-xs">No active threats detected. Intelligence systems are on continuous standby.</p>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                )}
            </div>

            {/* ── Performance Footer ── */}
            <div className="flex items-center justify-between pt-8 border-t border-white/[0.05]">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981] animate-pulse" />
                    <span className="text-[11px] font-medium text-[#666] uppercase tracking-widest">Neural Link: ACTIVE | Latency: 0.04ms</span>
                </div>
                <div className="text-[11px] text-[#444] font-medium uppercase tracking-widest italic">THANGAM_SEC_PRO_v4.2</div>
            </div>
        </div>
    );
}
