import React, { useState, useEffect } from 'react';
import { predictionService } from '../../services/predictionService';
import ForecastChart from '../../components/Predictions/ForecastChart';
import HighDemandTable from '../../components/Predictions/HighDemandTable';
import {
    TrendingUp, AlertCircle, RefreshCw, BarChart2,
    Sparkles, Calendar, ArrowUpRight, ArrowDownRight,
    Search, Layers, Zap, Shield, Target, Activity,
    ChevronRight, MoreHorizontal
} from 'lucide-react';

export default function SalesPredictionsPage() {
    const [loading, setLoading] = useState(true);
    const [forecastData, setForecastData] = useState([]);
    const [highDemandProducts, setHighDemandProducts] = useState([]);
    const [insights, setInsights] = useState([]);
    const [reorderRecs, setReorderRecs] = useState([]);
    const [lastUpdated, setLastUpdated] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [forecastRes, highDemandRes, insightsRes, reorderRes] = await Promise.all([
                predictionService.getSalesForecast(7),
                predictionService.getHighDemandProducts(0.7),
                predictionService.getInsights(),
                predictionService.getReorderRecommendations()
            ]);

            setForecastData(forecastRes.data || []);
            setHighDemandProducts(highDemandRes.data || []);
            setInsights(insightsRes.data || []);
            setReorderRecs(reorderRes.data || []);
            setLastUpdated(new Date());

        } catch (error) {
            console.error('Failed to load prediction data:', error);
        } finally {
            setLoading(false);
        }
    };

    const InsightCard = ({ insight }) => {
        const typeStyles = {
            warning: { border: 'border-red-500/30', bg: 'bg-red-500/5', icon: AlertCircle, text: 'text-red-400', accent: '#EF4444' },
            info: { border: 'border-blue-500/30', bg: 'bg-blue-500/5', icon: Target, text: 'text-blue-400', accent: '#60A5FA' },
            action: { border: 'border-[#3B82F6]/30', bg: 'bg-[#3B82F6]/5', icon: Zap, text: 'text-[#3B82F6]', accent: '#3B82F6' },
            success: { border: 'border-emerald-500/30', bg: 'bg-emerald-500/5', icon: Shield, text: 'text-emerald-400', accent: '#10B981' }
        };

        const style = typeStyles[insight.type] || typeStyles.info;
        const Icon = style.icon;

        return (
            <div className={`p-6 rounded-[28px] border ${style.border} ${style.bg} relative overflow-hidden group hover:scale-[1.02] transition-all duration-500 shadow-xl`}>
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Icon size={64} />
                </div>
                <div className="flex items-center gap-4 mb-4 relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center shadow-inner">
                        <Icon size={20} className={style.text} />
                    </div>
                    <h4 className="text-[13px] font-black uppercase tracking-[0.2em] text-white/90">{insight.title}</h4>
                </div>
                <p className="text-[14px] font-medium text-[#666] leading-relaxed italic mb-6 relative z-10">{insight.message}</p>
                {insight.action && (
                    <div className="pt-4 border-t border-white/5 relative z-10">
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <span className="text-[9px] font-black uppercase tracking-widest text-[#444]">Strategic Directive</span>
                                <p className="text-[13px] font-bold text-white tracking-tight">{insight.action}</p>
                            </div>
                            <ChevronRight size={16} className="text-[#333] group-hover:text-white transition-colors" />
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-20">
            <div className="max-w-[1600px] mx-auto px-10 pt-16">

                {/* ── Enterprise Header ── */}
                <header className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 flex items-center justify-center shadow-xl">
                                <TrendingUp size={24} className="text-[#3B82F6]" />
                            </div>
                            <div className="h-px w-12 bg-[#222222]" />
                            <span className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em]">Predictive Intelligence</span>
                        </div>
                        <h1 className="text-[42px] font-black text-white leading-tight tracking-tighter">Sales Forecasting</h1>
                        <p className="text-[14px] font-medium text-[#666] max-w-xl leading-relaxed italic">AI-driven projections for demand fluctuations and strategic inventory positioning.</p>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="bg-[#111111] border border-[#222222] rounded-2xl p-4 pr-10 flex items-center gap-6 shadow-2xl relative overflow-hidden group">
                            {lastUpdated && (
                                <div className="text-right">
                                    <div className="text-[9px] font-black text-[#444] uppercase tracking-widest leading-none mb-1">Last Calibration</div>
                                    <div className="text-[13px] font-black text-white tracking-widest">{lastUpdated.toLocaleTimeString('en-US', { hour12: false })} OPERATIONAL</div>
                                </div>
                            )}
                            <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                <Activity size={18} />
                            </div>
                        </div>
                        <button
                            onClick={fetchData}
                            disabled={loading}
                            className="group h-14 px-8 rounded-2xl bg-[#111111] border border-[#222222] text-[#3B82F6] flex items-center gap-4 font-black text-[11px] uppercase tracking-[0.3em] hover:border-[#3B82F6]/40 hover:bg-[#3B82F6]/5 transition-all shadow-xl active:scale-95 disabled:opacity-50"
                        >
                            <RefreshCw size={18} className={loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-700'} />
                            Refresh Link
                        </button>
                    </div>
                </header>

                {/* ── Intelligence Streams ── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    {insights.length > 0 ? (
                        insights.slice(0, 3).map((insight, idx) => (
                            <InsightCard key={idx} insight={insight} />
                        ))
                    ) : (
                        <div className="col-span-3 p-12 bg-[#111111] border border-[#222222] border-dashed rounded-[32px] flex flex-col items-center justify-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#222]">
                                <Sparkles size={28} />
                            </div>
                            <p className="text-[11px] font-black text-[#444] uppercase tracking-[0.4em]">Observing Operational Flow...</p>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-10 items-start">

                    {/* Forecast Visualization */}
                    <div className="space-y-10">
                        <div className="bg-[#111111] border border-[#222222] rounded-[40px] p-2 overflow-hidden shadow-2xl relative group">
                            <div className="px-10 py-10 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                        <BarChart2 size={20} />
                                    </div>
                                    <h3 className="text-[13px] font-black text-white uppercase tracking-[0.3em]">7-Day Projection</h3>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-[#3B82F6] animate-pulse" />
                                    <span className="text-[10px] font-black text-[#444] uppercase tracking-widest">Neural Stream Validated</span>
                                </div>
                            </div>
                            <div className="bg-[#0B0B0B]/50 rounded-[32px] p-6 mb-2 mx-2">
                                <ForecastChart data={forecastData} loading={loading} />
                            </div>
                        </div>

                        {/* Inventory Recommendations */}
                        <div className="bg-[#111111] border border-[#222222] rounded-[40px] p-10 shadow-2xl">
                            <div className="flex items-center justify-between mb-10">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                        <Layers size={20} />
                                    </div>
                                    <h3 className="text-[13px] font-black text-white uppercase tracking-[0.3em]">Replenishment Directives</h3>
                                </div>
                                <button className="p-2 text-[#333] hover:text-[#3B82F6] transition-colors"><MoreHorizontal size={20} /></button>
                            </div>

                            {reorderRecs.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {reorderRecs.map((rec, idx) => (
                                        <div key={idx} className="group flex items-center justify-between p-6 bg-[#0B0B0B] border border-[#222222] rounded-3xl hover:border-[#3B82F6]/40 hover:bg-[#3B82F6]/[0.02] transition-all shadow-inner">
                                            <div className="space-y-1">
                                                <div className="text-[14px] font-black text-white tracking-tight group-hover:text-[#3B82F6] transition-colors">{rec.product_name}</div>
                                                <div className="text-[10px] font-black text-[#444] uppercase tracking-widest">Reserve: {rec.current_stock} units</div>
                                            </div>
                                            <div className="flex items-center gap-6">
                                                <div className="text-right">
                                                    <div className="text-[20px] font-black text-[#3B82F6] tracking-tighter">+{rec.recommended_quantity}</div>
                                                    <div className="text-[9px] font-black text-[#444] uppercase tracking-widest leading-none">Target Opt</div>
                                                </div>
                                                <button className="w-10 h-10 rounded-xl bg-[#111111] border border-[#222222] flex items-center justify-center text-[#333] group-hover:text-[#3B82F6] transition-all">
                                                    <ChevronRight size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-12 text-center">
                                    <p className="text-[11px] font-black text-[#333] uppercase tracking-[0.4em]">Reserve Levels Optimal</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* High Demand Signals */}
                    <div className="bg-[#111111] border border-[#222222] rounded-[40px] shadow-2xl overflow-hidden flex flex-col group">
                        <div className="px-10 py-10 border-b border-[#222222] flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                    <Zap size={20} />
                                </div>
                                <h3 className="text-[13px] font-black text-white uppercase tracking-[0.3em]">Volatility Signals</h3>
                            </div>
                        </div>

                        <div className="flex-1 p-6">
                            <HighDemandTable products={highDemandProducts} loading={loading} />
                        </div>

                        <div className="px-10 py-8 bg-[#0B0B0B]/30 border-t border-[#222222]">
                            <div className="flex items-center justify-between text-[10px] font-black text-[#333] uppercase tracking-[0.2em]">
                                <span>Signals recalibrated hourly</span>
                                <div className="flex items-center gap-2 text-[#3B82F6]">
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] animate-pulse" />
                                    <span>Monitoring active</span>
                                </div>
                            </div>
                        </div>
                    </div>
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
