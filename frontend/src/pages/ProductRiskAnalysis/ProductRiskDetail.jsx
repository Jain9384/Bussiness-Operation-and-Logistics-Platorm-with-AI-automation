import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import productRiskService from '../../services/productRiskService';
import { predictionService } from '../../services/predictionService';
import {
    Shield, ShieldAlert, AlertTriangle, TrendingUp,
    Zap, Target, Activity, RefreshCw,
    ChevronLeft, ChevronRight, MoreHorizontal, Sparkles,
    CloudRain, CloudLightning, BarChart3, MessageSquare,
    CheckCircle2, XCircle, Info, ArrowUpRight, ArrowDownRight,
    Terminal, Database, Search
} from 'lucide-react';

export default function ProductRiskDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [riskData, setRiskData] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [feedbackForm, setFeedbackForm] = useState({
        isOpen: false,
        actualValue: '',
        userCorrection: '',
        feedbackText: '',
        type: 'demand_correction'
    });
    const [feedbackStatus, setFeedbackStatus] = useState(null);

    useEffect(() => {
        if (id) {
            fetchRiskDetails();
        }
    }, [id]);

    const fetchRiskDetails = async () => {
        try {
            setLoading(true);
            const data = await productRiskService.getProductRiskDetails(id);
            setRiskData(data.data);
        } catch (error) {
            console.error('Error fetching risk details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFeedbackSubmit = async (e) => {
        e.preventDefault();
        try {
            await predictionService.submitFeedback({
                prediction_id: riskData.latest_assessment.ai_prediction.prediction_id,
                product_id: riskData.product.inventory_id,
                actual_value: feedbackForm.actualValue ? parseFloat(feedbackForm.actualValue) : null,
                user_correction: feedbackForm.userCorrection,
                feedback_text: feedbackForm.feedbackText,
                feedback_type: feedbackForm.type
            });
            setFeedbackStatus({ type: 'success', message: 'Feedback submitted! Neural model recalibrated.' });
            setFeedbackForm({ ...feedbackForm, isOpen: false, actualValue: '', feedbackText: '' });
            setTimeout(fetchRiskDetails, 1000);
        } catch (error) {
            setFeedbackStatus({ type: 'error', message: 'Synchronization protocol failed.' });
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0B0B0B] flex flex-col items-center justify-center gap-6">
                <div className="relative">
                    <div className="w-20 h-20 rounded-3xl border-2 border-[#3B82F6]/20 animate-spin transition-all duration-[3000ms]" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Terminal className="text-[#3B82F6] animate-pulse" size={32} />
                    </div>
                </div>
                <p className="text-[11px] font-black text-white uppercase tracking-[0.4em]">Deciphering Neural Weights...</p>
            </div>
        );
    }

    if (!riskData) return null;

    const { product, latest_assessment: assessment, history } = riskData;
    const aiPrediction = assessment.ai_prediction || {};
    const externalFactors = aiPrediction.impact_factors || {};
    const anomalies = assessment.recommendations?.filter(r => r.category === 'anomaly') || [];

    const getRiskLevelColor = (level) => {
        switch (level.toLowerCase()) {
            case 'critical': return 'text-[#EF4444] border-[#EF4444]/30 bg-[#EF4444]/5';
            case 'high': return 'text-[#3B82F6] border-[#3B82F6]/30 bg-[#3B82F6]/5';
            case 'medium': return 'text-[#3B82F6] border-[#3B82F6]/30 bg-[#3B82F6]/5';
            default: return 'text-emerald-500 border-emerald-500/30 bg-emerald-500/5';
        }
    };

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-20">
            <div className="max-w-[1400px] mx-auto px-10 pt-16">

                {/* ── Enterprise Header ── */}
                <header className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-4 mb-4">
                            <button
                                onClick={() => navigate(-1)}
                                className="w-12 h-12 rounded-2xl bg-[#111111] border border-[#222222] flex items-center justify-center text-[#555] hover:text-[#3B82F6] hover:border-[#3B82F6]/40 transition-all shadow-xl group"
                            >
                                <ChevronLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
                            </button>
                            <div className="h-px w-12 bg-[#222222]" />
                            <span className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em]">Advanced Vulnerability Audit</span>
                        </div>
                        <div className="flex items-center gap-6">
                            <h1 className="text-[42px] font-black text-white leading-tight tracking-tighter">{product.product_name}</h1>
                            <span className="px-4 py-1.5 bg-[#111111] border border-[#222222] rounded-xl text-[10px] font-black text-[#444] uppercase tracking-widest mt-2">SKU: {product.sku}</span>
                        </div>
                    </div>

                    <div className={`px-8 py-4 rounded-2xl border font-black text-[13px] uppercase tracking-[0.3em] shadow-2xl flex items-center gap-4 ${getRiskLevelColor(assessment.risk_level)}`}>
                        <ShieldAlert size={20} />
                        {assessment.risk_level} Priority Designation
                    </div>
                </header>

                {/* ── Critical Alerts Ticker ── */}
                <div className="space-y-4 mb-16">
                    {externalFactors.factors?.weather?.severity === 'High' && (
                        <div className="p-6 bg-[#EF4444]/5 border border-[#EF4444]/20 rounded-3xl flex items-center gap-6 group hover:border-[#EF4444]/40 transition-all shadow-xl">
                            <div className="w-12 h-12 rounded-2xl bg-[#0B0B0B] border border-[#EF4444]/20 flex items-center justify-center text-[#EF4444] animate-pulse">
                                <CloudLightning size={24} />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-[13px] font-black text-white uppercase tracking-widest">Atmospheric Volatility Detected</h3>
                                <p className="text-[13px] font-medium text-red-400 group-hover:text-red-300 transition-colors">
                                    {externalFactors.factors.weather.condition} storm protocol active. Prototypical demand reduction of {((1 - externalFactors.demandMultiplier) * 100).toFixed(0)}% projected.
                                </p>
                            </div>
                        </div>
                    )}

                    {anomalies.length > 0 && (
                        <div className="p-6 bg-[#3B82F6]/5 border border-[#3B82F6]/20 rounded-3xl flex items-center gap-6 group hover:border-[#3B82F6]/40 transition-all shadow-xl">
                            <div className="w-12 h-12 rounded-2xl bg-[#0B0B0B] border border-[#3B82F6]/20 flex items-center justify-center text-[#3B82F6]">
                                <AlertTriangle size={24} />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-[13px] font-black text-white uppercase tracking-widest">Statistical Divergence Flagged</h3>
                                <p className="text-[13px] font-medium text-[#3B82F6]/80 group-hover:text-[#3B82F6] transition-colors">
                                    Metrics deviate from historical nominals (Z-Score &gt; 1.5). Autonomous investigation recommended.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Analysis Grid ── */}
                <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1.8fr] gap-10">

                    {/* Lateral Factors Control */}
                    <div className="space-y-10">
                        <section className="bg-[#111111] border border-[#222222] rounded-[40px] p-10 shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-5">
                                <BarChart3 size={100} className="text-[#3B82F6]" />
                            </div>
                            <h2 className="text-[13px] font-black text-white uppercase tracking-[0.3em] mb-12 flex items-center gap-4">
                                <Zap size={18} className="text-[#3B82F6]" />
                                Vector Analysis
                            </h2>
                            <div className="space-y-10">
                                {[
                                    { label: 'Inventory Integrity', val: assessment.stock_risk_score, color: assessment.stock_risk_score >= 8 ? '#EF4444' : '#3B82F6' },
                                    { label: 'Logistics Velocity', val: assessment.delivery_risk_score, color: assessment.delivery_risk_score >= 8 ? '#EF4444' : '#60A5FA' },
                                    { label: 'Demand Volatility', val: assessment.order_risk_score, color: assessment.order_risk_score >= 8 ? '#EF4444' : '#3B82F6' }
                                ].map((factor, i) => (
                                    <div key={i} className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-black text-[#555] uppercase tracking-widest">{factor.label}</span>
                                            <span className="text-[12px] font-black text-white uppercase tracking-widest leading-none">{Number(factor.val || 0).toFixed(1)} / 10</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-[#0B0B0B] rounded-full overflow-hidden shadow-inner">
                                            <div
                                                className="h-full rounded-full shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all duration-1000"
                                                style={{ width: `${factor.val * 10}%`, backgroundColor: factor.color }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="bg-[#111111] border border-[#222222] rounded-[40px] p-10 shadow-2xl">
                            <h2 className="text-[13px] font-black text-white uppercase tracking-[0.3em] mb-12 flex items-center gap-4">
                                <Sparkles size={18} className="text-[#3B82F6]" />
                                Autonomous Countermeasures
                            </h2>
                            <div className="space-y-4">
                                {assessment.recommendations.map((rec, idx) => (
                                    <div key={idx} className={`p-6 bg-[#0B0B0B] border rounded-3xl flex items-center justify-between group transition-all ${rec.priority === 'high' ? 'border-red-500/10 hover:border-red-500/30' : 'border-[#222222] hover:border-[#3B82F6]/30'}`}>
                                        <div className="flex items-center gap-5">
                                            <div className="w-10 h-10 rounded-xl bg-[#111111] border border-[#222222] flex items-center justify-center text-[#333] group-hover:text-[#3B82F6] transition-colors">
                                                {rec.category === 'anomaly' ? <Search size={18} /> : <Zap size={18} />}
                                            </div>
                                            <div className="space-y-1">
                                                <strong className="text-[14px] font-black text-white uppercase tracking-tight leading-none block">{rec.action}</strong>
                                                <p className="text-[10px] font-black text-[#444] uppercase tracking-widest">Impact Magnitude: {rec.impact > 0 ? '+' : ''}{rec.impact} Score</p>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-[#222] group-hover:text-white transition-colors" />
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    {/* Central Intelligence Unit */}
                    <div className="space-y-10">
                        <section className="bg-[#111111] border border-[#222222] rounded-[48px] p-12 shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-12 opacity-[0.02]">
                                <Brain size={200} className="text-[#3B82F6]" />
                            </div>
                            <h2 className="text-[13px] font-black text-white uppercase tracking-[0.3em] mb-12 flex items-center gap-4">
                                <Target size={18} className="text-[#3B82F6]" />
                                Predictive Matrix Synthesis
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-16">
                                <div className="p-8 bg-[#0B0B0B] border border-[#222222] rounded-[32px] shadow-inner relative group/stat hover:border-[#3B82F6]/30 transition-all">
                                    <div className="text-[9px] font-black text-[#444] uppercase tracking-widest mb-4">Projected Velocity (7d)</div>
                                    <div className="flex items-end gap-3 mb-2">
                                        <div className="text-[42px] font-black text-white tracking-tighter leading-none">{Number(aiPrediction.forecast_value || 0).toFixed(0)}</div>
                                        <div className="text-[14px] font-black text-[#3B82F6] mb-2 uppercase">Units</div>
                                    </div>
                                    <div className="flex items-center gap-2 mt-4 text-[11px] font-black uppercase tracking-widest text-emerald-500/60 group-hover/stat:text-emerald-500 transition-colors">
                                        <Activity size={12} />
                                        Confidence: {(aiPrediction.confidence_score * 100).toFixed(0)}%
                                    </div>
                                </div>
                                <div className="p-8 bg-[#0B0B0B] border border-[#222222] rounded-[32px] shadow-inner flex flex-col justify-center gap-6">
                                    <h3 className="text-[10px] font-black text-[#444] uppercase tracking-widest border-b border-[#222] pb-4">Variable Contributions</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {externalFactors.factors?.weather && (
                                            <span className="px-4 py-2 bg-blue-500/5 border border-blue-500/20 text-blue-400 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                                <CloudRain size={12} /> WEATHER: {externalFactors.factors.weather.condition}
                                            </span>
                                        )}
                                        {externalFactors.factors?.market && (
                                            <span className="px-4 py-2 bg-blue-600/5 border border-blue-500/20 text-blue-400 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                                <TrendingUp size={12} /> MARKET: {externalFactors.factors.market.trend}
                                            </span>
                                        )}
                                        <span className="px-4 py-2 bg-[#111111] border border-[#222222] text-[#444] rounded-xl text-[10px] font-black uppercase tracking-widest">TEMPORAL: NOMINAL</span>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-12 border-t border-[#222222]">
                                <h3 className="text-[11px] font-black text-white uppercase tracking-[0.3em] mb-8">Neural Stream Fidelity Audit</h3>
                                <div className="flex items-center justify-between">
                                    <p className="text-[13px] font-medium text-[#555] italic">Is the predictive synthesis aligned with observed reality?</p>
                                    <div className="flex gap-4">
                                        <button
                                            onClick={() => setFeedbackStatus({ type: 'success', message: 'Fidelity Confirmed. Weight distribution stabilized.' })}
                                            className="px-8 py-4 bg-[#111111] border border-[#222222] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:border-emerald-500/40 hover:text-emerald-500 transition-all flex items-center gap-3"
                                        >
                                            <CheckCircle2 size={16} /> Affirmative
                                        </button>
                                        <button
                                            onClick={() => setFeedbackForm({ ...feedbackForm, isOpen: true })}
                                            className="px-8 py-4 bg-[#111111] border border-[#222222] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:border-red-500/40 hover:text-red-500 transition-all flex items-center gap-3"
                                        >
                                            <XCircle size={16} /> Divergent
                                        </button>
                                    </div>
                                </div>
                                {feedbackStatus && (
                                    <div className={`mt-8 p-5 rounded-2xl border text-[12px] font-black uppercase tracking-widest flex items-center gap-4 animate-in fade-in slide-in-from-top-4 ${feedbackStatus.type === 'success' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' : 'bg-red-500/5 border-red-500/20 text-red-400'}`}>
                                        <Info size={18} /> {feedbackStatus.message}
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            </div>

            {/* ── Feedback Calibration Modal ── */}
            {feedbackForm.isOpen && (
                <div className="fixed inset-0 z-[100] bg-[#0B0B0B]/90 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in">
                    <div className="bg-[#111111] border border-[#222222] rounded-[48px] p-12 max-w-2xl w-full shadow-[0_0_100px_rgba(0,0,0,0.5)] relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-12 opacity-[0.05]">
                            <MessageSquare size={120} className="text-[#3B82F6]" />
                        </div>

                        <div className="relative z-10 space-y-10">
                            <div className="space-y-2">
                                <div className="flex items-center gap-4 text-[#3B82F6] mb-6">
                                    <Terminal size={32} />
                                    <div className="h-px flex-1 bg-[#222222]" />
                                </div>
                                <h2 className="text-[32px] font-black text-white leading-tight tracking-tighter">Human-in-the-Loop Calibration</h2>
                                <p className="text-[14px] font-medium text-[#666] leading-relaxed italic">Injecting contextual grounding to improve neural weight distribution accuracy.</p>
                            </div>

                            <form onSubmit={handleFeedbackSubmit} className="space-y-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-[#444] uppercase tracking-widest ml-1">Anomalous Vector Descriptor</label>
                                    <div className="bg-[#0B0B0B] border border-[#222222] rounded-2xl p-2">
                                        <select
                                            value={feedbackForm.type}
                                            onChange={(e) => setFeedbackForm({ ...feedbackForm, type: e.target.value })}
                                            className="w-full bg-transparent px-4 py-3 text-[13px] font-bold text-white uppercase tracking-widest outline-none border-none cursor-pointer"
                                        >
                                            <option value="demand_correction">Demand Projection Divergence</option>
                                            <option value="risk_score_correction">Risk Index Misalignment</option>
                                            <option value="false_positive_anomaly">Anomalous False Positive</option>
                                        </select>
                                    </div>
                                </div>

                                {feedbackForm.type === 'demand_correction' && (
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-[#444] uppercase tracking-widest ml-1">Observed Metric Value</label>
                                        <div className="bg-[#0B0B0B] border border-[#222222] rounded-2xl p-2 group focus-within:border-[#3B82F6]/30 transition-all">
                                            <input
                                                type="number"
                                                placeholder="ENTER QUANTITATIVE DATA..."
                                                value={feedbackForm.actualValue}
                                                onChange={(e) => setFeedbackForm({ ...feedbackForm, actualValue: e.target.value })}
                                                className="w-full bg-transparent px-4 py-3 text-[13px] font-bold text-white uppercase tracking-widest outline-none border-none placeholder:text-[#222]"
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-[#444] uppercase tracking-widest ml-1">Contextual Metadata</label>
                                    <div className="bg-[#0B0B0B] border border-[#222222] rounded-3xl p-4 group focus-within:border-[#3B82F6]/30 transition-all">
                                        <textarea
                                            placeholder="PROVIDE QUALITATIVE INSIGHTS FOR NEURAL TRAINING..."
                                            value={feedbackForm.feedbackText}
                                            onChange={(e) => setFeedbackForm({ ...feedbackForm, feedbackText: e.target.value })}
                                            className="w-full bg-transparent h-32 px-2 py-1 text-[13px] font-bold text-white uppercase tracking-widest leading-relaxed outline-none border-none resize-none placeholder:text-[#222]"
                                        ></textarea>
                                    </div>
                                </div>

                                <div className="flex gap-6 pt-6">
                                    <button
                                        type="button"
                                        onClick={() => setFeedbackForm({ ...feedbackForm, isOpen: false })}
                                        className="flex-1 py-5 bg-[#111111] border border-[#222222] text-[#555] rounded-[28px] text-[11px] font-black uppercase tracking-widest hover:border-white/10 hover:text-white transition-all shadow-xl"
                                    >
                                        Abort
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 py-5 bg-[#3B82F6] text-[#0B0B0B] rounded-[28px] text-[11px] font-black uppercase tracking-widest hover:shadow-[0_10px_30px_rgba(59,130,246,0.3)] hover:-translate-y-1 transition-all shadow-2xl"
                                    >
                                        Submit Calibration
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #222; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3B82F6; }
            `}</style>
        </div>
    );
}

// Internal Brain icon for convenience
function Brain({ className, size }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.54Z" />
            <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.54Z" />
        </svg>
    );
}
