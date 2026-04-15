import React, { useEffect, useState } from 'react';
import { usePredictions } from '../../contexts/PredictionContext';
import SalesForecastChart from '../../components/Predictions/SalesForecastChart';
import HighDemandProducts from '../../components/Predictions/HighDemandProducts';
import ReorderRecommendations from '../../components/Predictions/ReorderRecommendations';
import PredictionInsights from '../../components/Predictions/PredictionInsights';
import AccuracyMetrics from '../../components/Predictions/AccuracyMetrics';
import {
    BrainCircuit, TrendingUp, Zap, Target, Shield,
    Layers, RefreshCw, BarChart2, Activity,
    ChevronRight, MoreHorizontal, Calendar,
    AlertTriangle, Sparkles
} from 'lucide-react';

export default function PredictionsPage() {
    const {
        salesForecast,
        highDemandProducts,
        reorderRecommendations,
        accuracyMetrics,
        insights,
        loading,
        error,
        fetchSalesForecast,
        fetchHighDemandProducts,
        fetchReorderRecommendations,
        fetchAccuracyMetrics,
        fetchInsights
    } = usePredictions();

    const [activeTab, setActiveTab] = useState('forecast');
    const [forecastDays, setForecastDays] = useState(7);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            await Promise.all([
                fetchSalesForecast(forecastDays),
                fetchHighDemandProducts(),
                fetchReorderRecommendations(),
                fetchAccuracyMetrics(),
                fetchInsights()
            ]);
        } catch (err) {
            console.error('Error loading prediction data:', err);
        }
    };

    const handleRefresh = () => {
        loadData();
    };

    if (loading && salesForecast.length === 0) {
        return (
            <div className="min-h-screen bg-[#0B0B0B] flex flex-col items-center justify-center gap-6">
                <div className="relative">
                    <div className="w-20 h-20 rounded-3xl border-2 border-[#3B82F6]/20 animate-spin transition-all duration-[3000ms]" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <BrainCircuit className="text-[#3B82F6] animate-pulse" size={32} />
                    </div>
                </div>
                <div className="flex flex-col items-center gap-2">
                    <p className="text-[11px] font-black text-white uppercase tracking-[0.4em]">Initializing Core</p>
                    <p className="text-[10px] font-black text-[#444] uppercase tracking-[0.2em]">Synapsing ML Components...</p>
                </div>
            </div>
        );
    }

    const tabs = [
        { id: 'forecast', label: 'Sales Forecast', icon: TrendingUp },
        { id: 'demand', label: 'High Demand', icon: Zap },
        { id: 'reorder', label: 'Directives', icon: Layers },
        { id: 'accuracy', label: 'Accuracy', icon: Target }
    ];

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-20">
            <div className="max-w-[1600px] mx-auto px-10 pt-16">

                {/* ── Enterprise Header ── */}
                <header className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 flex items-center justify-center shadow-xl">
                                <BrainCircuit size={24} className="text-[#3B82F6]" />
                            </div>
                            <div className="px-3 py-1 bg-[#3B82F6] text-[#0B0B0B] text-[9px] font-black uppercase tracking-widest rounded-lg">Neural V5</div>
                        </div>
                        <h1 className="text-[42px] font-black text-white leading-tight tracking-tighter">AI Predictions</h1>
                        <p className="text-[14px] font-medium text-[#666] max-w-xl leading-relaxed italic">High-velocity forecasting and autonomous inventory intelligence fueled by enterprise deep-learning models.</p>
                    </div>

                    <button
                        onClick={handleRefresh}
                        disabled={loading}
                        className="group flex items-center gap-4 bg-[#111111] border border-[#222222] rounded-2xl p-5 hover:border-[#3B82F6]/40 transition-all shadow-2xl disabled:opacity-50"
                    >
                        <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                            <RefreshCw size={18} className={loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-700'} />
                        </div>
                        <div className="text-left pr-4">
                            <div className="text-[9px] font-black text-[#444] uppercase tracking-widest leading-none mb-1">Calibration</div>
                            <div className="text-[12px] font-black text-white uppercase tracking-widest leading-none">Force Update</div>
                        </div>
                    </button>
                </header>

                {error && (
                    <div className="mb-12 p-6 bg-red-500/5 border border-red-500/20 rounded-3xl flex items-center justify-between gap-6 group">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-[#111111] border border-red-500/20 flex items-center justify-center text-red-500">
                                <AlertTriangle size={20} />
                            </div>
                            <span className="text-[13px] font-bold text-red-400/80 tracking-tight">{error}</span>
                        </div>
                        <button
                            onClick={() => loadData()}
                            className="bg-red-500 text-white text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-xl hover:shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all"
                        >
                            Reconnect
                        </button>
                    </div>
                )}

                {/* AI Insights & High Fidelity Metrics */}
                <div className="mb-16">
                    {insights && insights.length > 0 && (
                        <PredictionInsights insights={insights} />
                    )}
                </div>

                {/* ── Tabs Navigation ── */}
                <div className="flex items-center gap-4 mb-12 border-b border-[#222222] pb-6">
                    {tabs.map(tab => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-4 px-8 py-5 rounded-[24px] transition-all relative group ${active ? 'bg-[#3B82F6]/10 text-white border border-[#3B82F6]/20 shadow-xl' : 'text-[#555] hover:text-[#A0A0A0] hover:bg-[#111111]'}`}
                            >
                                <Icon size={18} className={active ? 'text-[#3B82F6]' : 'text-[#333] group-hover:text-[#555]'} />
                                <span className="text-[12px] font-black uppercase tracking-widest">{tab.label}</span>
                                {active && (
                                    <div className="absolute -bottom-[25px] left-[20%] right-[20%] h-1 bg-[#3B82F6] rounded-t-full shadow-[0_-5px_20px_rgba(59,130,246,0.5)]" />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* ── Contextual Content ── */}
                <div className="grid grid-cols-1 gap-12">
                    {activeTab === 'forecast' && (
                        <div className="bg-[#111111] border border-[#222222] rounded-[48px] p-12 shadow-2xl overflow-hidden relative group">
                            <div className="flex items-center justify-between mb-12 relative z-10">
                                <div className="space-y-1">
                                    <h2 className="text-[20px] font-black text-white tracking-tight">Demand Trajectory</h2>
                                    <p className="text-[11px] font-black text-[#444] uppercase tracking-widest">Temporal Sales Distribution</p>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="flex items-center gap-3 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-5 py-3 shadow-inner">
                                        <Calendar size={16} className="text-[#3B82F6]" />
                                        <select
                                            value={forecastDays}
                                            onChange={(e) => {
                                                setForecastDays(parseInt(e.target.value));
                                                fetchSalesForecast(parseInt(e.target.value));
                                            }}
                                            className="bg-transparent text-[12px] font-black text-white uppercase tracking-widest outline-none cursor-pointer"
                                        >
                                            <option value={7}>07 Days</option>
                                            <option value={14}>14 Days</option>
                                            <option value={30}>30 Days</option>
                                        </select>
                                    </div>
                                    <button className="p-3 bg-[#0B0B0B] border border-[#222222] rounded-2xl text-[#333] hover:text-[#3B82F6] transition-all"><MoreHorizontal size={20} /></button>
                                </div>
                            </div>

                            <div className="bg-[#0B0B0B]/50 rounded-[40px] p-8 shadow-inner relative z-10">
                                <SalesForecastChart data={salesForecast} />
                            </div>

                            <div className="mt-12 flex items-center justify-between border-t border-[#222222] pt-8 opacity-40 group-hover:opacity-100 transition-opacity duration-700">
                                <div className="flex items-center gap-4">
                                    <Activity size={18} className="text-[#3B82F6]" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-[#444]">Real-time projection link active</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] animate-pulse" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-[#3B82F6]">Stream Calibrated</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'demand' && (
                        <div className="bg-[#111111] border border-[#222222] rounded-[48px] p-12 shadow-2xl">
                            <div className="flex items-center gap-4 mb-10">
                                <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                    <Zap size={20} />
                                </div>
                                <h2 className="text-[18px] font-black text-white uppercase tracking-widest">Volatility Signals</h2>
                            </div>
                            <HighDemandProducts products={highDemandProducts} />
                        </div>
                    )}

                    {activeTab === 'reorder' && (
                        <div className="bg-[#111111] border border-[#222222] rounded-[48px] p-12 shadow-2xl">
                            <div className="flex items-center gap-4 mb-10">
                                <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                    <Layers size={20} />
                                </div>
                                <h2 className="text-[18px] font-black text-white uppercase tracking-widest">Replenishment Directives</h2>
                            </div>
                            <ReorderRecommendations recommendations={reorderRecommendations} />
                        </div>
                    )}

                    {activeTab === 'accuracy' && (
                        <div className="bg-[#111111] border border-[#222222] rounded-[48px] p-12 shadow-2xl">
                            <div className="flex items-center gap-4 mb-10">
                                <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                    <Target size={20} />
                                </div>
                                <h2 className="text-[18px] font-black text-white uppercase tracking-widest">Model Fidelity</h2>
                            </div>
                            <AccuracyMetrics metrics={accuracyMetrics} />
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #222; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3B82F6; }
            `}</style>
        </div>
    );
}
