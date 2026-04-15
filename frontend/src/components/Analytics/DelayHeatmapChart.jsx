import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from 'recharts';

const DelayHeatmapChart = ({ data }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-white/20">
                <BarChart size={48} className="mb-2 opacity-20" />
                <p className="text-xs uppercase font-bold tracking-widest">No Delay Data</p>
            </div>
        );
    }

    // Colors mapping based on generic count severity (higher count = more red)
    const getColor = (count) => {
        if (count > 20) return '#f43f5e'; // Rose
        if (count > 10) return '#fbbf24'; // Amber
        return '#22d3ee'; // Cyan
    };

    return (
        <div className="h-full w-full min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                        dataKey="location" 
                        stroke="rgba(255,255,255,0.2)" 
                        tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: 'bold' }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis 
                        stroke="rgba(255,255,255,0.2)" 
                        tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: 'bold' }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                        contentStyle={{
                            backgroundColor: 'rgba(15, 15, 15, 0.9)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '16px',
                            padding: '12px',
                            backdropFilter: 'blur(10px)',
                            color: '#fff'
                        }}
                    />
                    <defs>
                        <filter id="glow-heatmap">
                            <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                            <feMerge>
                                <feMergeNode in="coloredBlur"/>
                                <feMergeNode in="SourceGraphic"/>
                            </feMerge>
                        </filter>
                    </defs>
                    <Bar dataKey="count" radius={[4, 4, 0, 0]} name="Delayed Orders">
                        {data.map((entry, index) => (
                            <Cell 
                                key={`cell-${index}`} 
                                fill={getColor(entry.count)} 
                                style={{ filter: 'url(#glow-heatmap)' }}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default DelayHeatmapChart;
