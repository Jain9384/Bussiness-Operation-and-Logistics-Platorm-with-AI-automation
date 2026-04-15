import React, { useState, useEffect } from 'react';
import { Lightbulb, TrendingUp, AlertTriangle, Package } from 'lucide-react';
import axios from 'axios';

const AIInsightsPanel = () => {
    const [insights, setInsights] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchInsights = async () => {
            try {
                // Fetch basic data to generate insights from
                const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

                // Fetch recent risks for insights (if backend endpoint exists)
                const risksRes = await axios.get(`${API_URL}/risks`, { withCredentials: true }).catch(() => ({ data: [] }));
                const risks = risksRes.data.content || risksRes.data || [];

                const generatedInsights = [];

                if (risks.length > 0) {
                    const highRisks = risks.filter(r => r.risk_level === 'High' || r.risk_level === 'Critical' || r.risk_score >= 7.0);
                    if (highRisks.length > 0) {
                        generatedInsights.push({
                            id: 1,
                            type: 'risk',
                            icon: <AlertTriangle size={18} className="text-red-400" />,
                            title: 'High Risk Alert',
                            message: `Detected ${highRisks.length} active high-risk orders requiring immediate review.`,
                            action: 'Review Risks'
                        });
                    }
                }

                // Add static forecasting insights for demonstration
                generatedInsights.push({
                    id: 2,
                    type: 'forecast',
                    icon: <TrendingUp size={18} className="text-[#3B82F6]" />,
                    title: 'Sales Prediction',
                    message: 'AI expects a 15% increase in outbound volume next week based on historical momentum.',
                    action: 'View Projection'
                });

                generatedInsights.push({
                    id: 3,
                    type: 'inventory',
                    icon: <Package size={18} className="text-blue-400" />,
                    title: 'Inventory Optimization',
                    message: 'Rebalancing inventory from West Coast to Midwest could reduce shipping costs by 8%.',
                    action: 'Optimize Now'
                });

                setInsights(generatedInsights);
            } catch (error) {
                console.error('Failed to load insights:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchInsights();
    }, []);

    if (isLoading) {
        return (
            <div className="w-80 bg-[#121212] border-l border-[#222] p-6 hidden lg:flex flex-col">
                <div className="h-6 w-32 bg-[#222] rounded animate-pulse mb-8" />
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 bg-[#1a1a1a] rounded-xl animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="w-full h-full bg-[#050505] p-6 flex flex-col overflow-y-auto custom-scrollbar">
            <div className="flex items-center gap-2 mb-8">
                <Lightbulb size={20} className="text-[#888]" />
                <h2 className="text-white font-bold tracking-tight text-[15px]">AI Insights</h2>
            </div>

            <div className="space-y-6">
                {insights.map(insight => (
                    <div key={insight.id} className="bg-[#111] border border-white/[0.03] rounded-2xl p-6 hover:border-white/10 transition-all shadow-xl group">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-white/[0.03] flex items-center justify-center border border-white/[0.05]">
                                {insight.icon}
                            </div>
                            <h3 className="text-[14px] font-bold text-white tracking-tight">{insight.title}</h3>
                        </div>
                        <p className="text-[12px] text-[#666] leading-relaxed mb-6 font-medium">
                            {insight.message}
                        </p>
                        <button className="w-full py-2.5 rounded-xl bg-white/[0.03] text-white text-[12px] font-bold hover:bg-white hover:text-black transition-all border border-white/[0.05]">
                            {insight.action}
                        </button>
                    </div>
                ))}
            </div>

            <div className="mt-12 pt-8 border-t border-white/[0.03]">
                <div className="bg-[#1d4ed8]/10 border border-[#1d4ed8]/20 rounded-2xl p-5 shadow-2xl">
                    <h3 className="text-[13px] font-bold text-[#1d4ed8] mb-2 tracking-tight">Continuous Learning</h3>
                    <p className="text-[11px] text-[#2563eb]/70 leading-relaxed font-medium">
                        The Structur AGI model retrains automatically every 6 hours using PostgreSQL vector embeddings for precision.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AIInsightsPanel;
