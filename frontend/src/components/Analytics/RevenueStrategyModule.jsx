import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { ShoppingBag, TrendingUp, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const RevenueStrategyModule = ({ data }) => {
    const { totalValuation, avgOrderValue, marketSegments, forecastAccuracy, costEfficiency } = data || {};

    const COLORS = ['#a855f7', '#22d3ee', '#ec4899', '#f43f5e'];

    const chartData = useMemo(() => {
        if (!marketSegments) return [];
        return marketSegments.map(s => ({
            name: s.name,
            value: s.revenue
        }));
    }, [marketSegments]);

    const kpiItems = [
        { label: 'Avg Order Value', value: `₹${Math.round(avgOrderValue || 0).toLocaleString()}`, icon: ShoppingBag, color: 'text-cyan-400' },
        { label: 'Forecast Accuracy', value: `${forecastAccuracy || 0}%`, icon: TrendingUp, color: 'text-purple-400' },
        { label: 'Cost Efficiency', value: costEfficiency || '+0.0%', icon: Zap, color: 'text-pink-400' }
    ];

    return (
        <div className="relative">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                        Revenue Strategy Analysis
                    </h2>
                    <p className="text-xs text-white/30 font-medium uppercase tracking-wider">Market segment performance</p>
                </div>
                <div className="text-right">
                    <p className="text-[9px] uppercase font-black text-white/30 tracking-widest mb-1">Total Valuation</p>
                    <p className="text-2xl font-black text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.3)]">
                        ₹{(totalValuation || 0).toLocaleString()}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Donut Chart */}
                <div className="lg:col-span-4 h-64 relative">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={8}
                                dataKey="value"
                                stroke="none"
                            >
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <RechartsTooltip 
                                contentStyle={{ 
                                    backgroundColor: 'rgba(15, 15, 15, 0.9)', 
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '12px',
                                    fontSize: '12px'
                                }}
                                itemStyle={{ color: '#fff' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    {/* Center Overlay */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-[10px] uppercase font-bold text-white/20 tracking-tighter">Segments</span>
                        <span className="text-sm font-black text-white/60">{marketSegments?.length || 0}</span>
                    </div>
                </div>

                {/* KPI Grid */}
                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                    {kpiItems.map((item, idx) => (
                        <motion.div 
                            key={idx} 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="p-6 rounded-[24px] bg-white/[0.02] border border-white/[0.05] flex flex-col items-center justify-center text-center gap-4 hover:bg-white/[0.04] transition-colors"
                        >
                            <div className={`p-3 rounded-2xl bg-white/[0.03] ${item.color}`}>
                                <item.icon size={22} />
                            </div>
                            <div>
                                <p className="text-[10px] uppercase font-black text-white/30 tracking-[0.2em] mb-1">{item.label}</p>
                                <p className="text-2xl font-black text-white tracking-tight">{item.value}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default RevenueStrategyModule;
