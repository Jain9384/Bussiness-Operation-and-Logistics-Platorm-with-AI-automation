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

const SupplierPerformanceChart = ({ data }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-white/20">
                <BarChart size={48} className="mb-2 opacity-20" />
                <p className="text-xs uppercase font-bold tracking-widest">No Supplier Data</p>
            </div>
        );
    }

    // Color based on performance percentage
    const getColor = (percentage) => {
        const val = parseFloat(percentage);
        if (val >= 90) return '#10b981'; // Emerald
        if (val >= 75) return '#fbbf24'; // Amber
        return '#f43f5e'; // Rose
    };

    return (
        <div className="h-full w-full min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                    <XAxis 
                        type="number" 
                        domain={[0, 100]} 
                        stroke="rgba(255,255,255,0.2)" 
                        tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: 'bold' }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `${v}%`}
                    />
                    <YAxis 
                        dataKey="name" 
                        type="category" 
                        width={100}
                        stroke="rgba(255,255,255,0.2)" 
                        tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: 'bold' }}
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
                        <filter id="glow-supplier">
                            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                            <feMerge>
                                <feMergeNode in="coloredBlur"/>
                                <feMergeNode in="SourceGraphic"/>
                            </feMerge>
                        </filter>
                    </defs>
                    <Bar dataKey="on_time_percentage" radius={[0, 4, 4, 0]} name="On-Time Delivery %" barSize={20}>
                        {data.map((entry, index) => (
                            <Cell 
                                key={`cell-${index}`} 
                                fill={getColor(entry.on_time_percentage)} 
                                style={{ filter: 'url(#glow-supplier)' }}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default SupplierPerformanceChart;
