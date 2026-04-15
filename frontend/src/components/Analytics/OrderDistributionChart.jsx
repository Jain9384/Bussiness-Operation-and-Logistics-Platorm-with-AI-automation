import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const NEON_COLORS = ['#22d3ee', '#a855f7', '#ec4899', '#fbbf24', '#10b981', '#f43f5e'];

const OrderDistributionChart = ({ data, neon = false }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-white/20">
                <p className="text-[10px] uppercase font-bold tracking-widest">No categorical data</p>
            </div>
        );
    }

    return (
        <div className="h-full relative">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <defs>
                        {NEON_COLORS.map((color, index) => (
                            <filter id={`neon-glow-${index}`} key={index}>
                                <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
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
                        innerRadius="60%"
                        outerRadius="80%"
                        paddingAngle={8}
                        dataKey="value"
                        stroke="none"
                        animationBegin={0}
                        animationDuration={1500}
                    >
                        {data.map((entry, index) => (
                            <Cell 
                                key={`cell-${index}`} 
                                fill={NEON_COLORS[index % NEON_COLORS.length]} 
                                style={{ filter: `url(#neon-glow-${index % NEON_COLORS.length})` }}
                                className="hover:opacity-80 transition-opacity cursor-pointer"
                            />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(15, 15, 15, 0.9)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '12px',
                            backdropFilter: 'blur(10px)',
                            fontSize: '11px',
                            color: '#fff'
                        }}
                        itemStyle={{ fontWeight: 'bold' }}
                    />
                </PieChart>
            </ResponsiveContainer>
            
            {/* Legend Overlays or Center Text could go here if needed */}
        </div>
    );
};

export default OrderDistributionChart;
