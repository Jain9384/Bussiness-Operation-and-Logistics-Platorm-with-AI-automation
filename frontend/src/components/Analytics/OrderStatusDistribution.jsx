import React from 'react';
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
    Legend
} from 'recharts';

const NEON_COLORS = {
    created: '#fbbf24', // Amber
    confirmed: '#22d3ee', // Cyan
    packed: '#a855f7', // Purple
    shipped: '#ec4899', // Pink
    delivered: '#10b981', // Emerald
    cancelled: '#f43f5e', // Rose
    failed: '#6b7280'
};

const OrderStatusDistribution = ({ data, colors }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-white/20">
                <PieChart size={48} className="mb-2 opacity-20" />
                <p className="text-xs uppercase font-bold tracking-widest">No status data</p>
            </div>
        );
    }

    const total = data.reduce((sum, item) => sum + (item.value || 0), 0);

    return (
        <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Pie Chart */}
            <div className="h-full min-h-[250px] relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <defs>
                            {Object.entries(NEON_COLORS).map(([key, color]) => (
                                <filter id={`glow-${key}`} key={key}>
                                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                                    <feMerge>
                                        <feMergeNode in="coloredBlur"/>
                                        <feMergeNode in="SourceGraphic"/>
                                    </feMerge>
                                </filter>
                            ))}
                        </defs>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            paddingAngle={5}
                            outerRadius="85%"
                            innerRadius="65%"
                            stroke="none"
                            dataKey="value"
                            nameKey="name"
                            animationBegin={0}
                            animationDuration={1500}
                        >
                            {data.map((entry, index) => (
                                <Cell 
                                    key={`cell-${index}`} 
                                    fill={NEON_COLORS[entry.status] || '#8884d8'}
                                    style={{ filter: `url(#glow-${entry.status})` }}
                                    className="hover:opacity-80 transition-opacity cursor-pointer shadow-xl"
                                />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(15, 15, 15, 0.9)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '16px',
                                padding: '12px',
                                backdropFilter: 'blur(10px)',
                                color: '#fff'
                            }}
                            itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                            cursor={{ fill: 'transparent' }}
                        />
                    </PieChart>
                </ResponsiveContainer>
                
                {/* Center Stats */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] uppercase font-bold text-white/30 tracking-widest">Fulfillment</span>
                    <span className="text-3xl font-black text-white">{total.toLocaleString()}</span>
                </div>
            </div>

            {/* Legend & Breakdown */}
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {data.map((item, index) => (
                    <div 
                        key={index} 
                        className="group flex items-center justify-between p-3 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] transition-all"
                    >
                        <div className="flex items-center gap-3">
                            <div 
                                className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)]" 
                                style={{ backgroundColor: NEON_COLORS[item.status] || '#8884d8', boxShadow: `0 0 10px ${NEON_COLORS[item.status]}44` }}
                            />
                            <div className="flex flex-col">
                                <span className="text-xs font-bold text-white/70 uppercase tracking-tight">{item.name}</span>
                                <span className="text-[10px] text-white/20">{total > 0 ? ((item.value / total) * 100).toFixed(1) : 0}% of volume</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-sm font-black text-white">{item.value.toLocaleString()}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default OrderStatusDistribution;
