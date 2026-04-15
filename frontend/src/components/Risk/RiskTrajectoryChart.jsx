import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function RiskTrajectoryChart({ data }) {
    if (!data || data.length === 0) {
        return (
            <div className="h-[300px] flex items-center justify-center text-[#555] font-black tracking-widest text-[11px] uppercase">
                Awaiting Telemetry...
            </div>
        );
    }

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-[#111111] border border-[#222222] p-4 rounded-xl shadow-2xl">
                    <p className="text-[#3B82F6] font-black text-[12px] uppercase tracking-widest mb-1">{label}</p>
                    <p className="text-white font-mono text-[14px]">
                        Risk Volume: <span className="font-bold">{payload[0].value}</span>
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="w-full h-[300px] relative">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={data}
                    margin={{ top: 20, right: 30, left: -20, bottom: 0 }}
                >
                    <defs>
                        <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                    <XAxis
                        dataKey="time"
                        stroke="#555"
                        tick={{ fill: '#555', fontSize: 10, fontWeight: 800 }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke="#555"
                        tick={{ fill: '#555', fontSize: 10, fontWeight: 800 }}
                        tickLine={false}
                        axisLine={false}
                        domain={[0, 'auto']}
                        allowDecimals={false}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#333', strokeWidth: 1, strokeDasharray: '4 4' }} />
                    <Area
                        type="monotone"
                        dataKey="risk"
                        stroke="#3B82F6"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorRisk)"
                        animationDuration={1500}
                        activeDot={{ r: 6, fill: '#3B82F6', stroke: '#0B0B0B', strokeWidth: 2 }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

