import React from 'react';
import { Users } from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
    AreaChart,
    Area
} from 'recharts';

const NEON_COLORS = ['#22d3ee', '#a855f7', '#ec4899', '#fbbf24', '#10b981', '#f43f5e'];

const LoginActivityChart = ({ data, neon = false }) => {
    if (!data) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-white/20">
                <Users size={48} className="mb-2 opacity-20" />
                <p className="text-xs uppercase font-bold tracking-widest">No activity data</p>
            </div>
        );
    }

    const { dailyLogins = [], deviceDistribution = [], activeUsers = [], totalLogins = 0, totalUniqueUsers = 0 } = data;

    return (
        <div className="h-full flex flex-col gap-6">
            {/* Summary Stats Row */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4 backdrop-blur-sm">
                    <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest mb-1">Total Auth</p>
                    <p className="text-2xl font-black text-white">{totalLogins.toLocaleString()}</p>
                </div>
                <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4 backdrop-blur-sm">
                    <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest mb-1">Unique IDs</p>
                    <p className="text-2xl font-black text-cyan-400">{totalUniqueUsers.toLocaleString()}</p>
                </div>
            </div>

            {/* Main Trend Chart */}
            <div className="flex-1 min-h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyLogins}>
                        <defs>
                            <linearGradient id="colorLogins" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="white" strokeOpacity={0.05} vertical={false} />
                        <XAxis 
                            dataKey="date" 
                            stroke="rgba(255,255,255,0.2)" 
                            tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 'bold' }}
                            tickFormatter={(value) => {
                                const date = new Date(value);
                                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                            }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <YAxis hide />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(15, 15, 15, 0.9)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '12px',
                                backdropFilter: 'blur(10px)',
                                fontSize: '12px'
                            }}
                            itemStyle={{ color: '#22d3ee' }}
                        />
                        <Area 
                            type="monotone" 
                            dataKey="logins" 
                            stroke="#22d3ee" 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#colorLogins)" 
                            animationDuration={2000}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Device Distribution Pills */}
            <div className="flex flex-wrap gap-3">
                {deviceDistribution.map((entry, index) => (
                    <div 
                        key={index} 
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/5"
                    >
                        <div 
                            className="w-2 h-2 rounded-full" 
                            style={{ 
                                backgroundColor: NEON_COLORS[index % NEON_COLORS.length],
                                boxShadow: `0 0 8px ${NEON_COLORS[index % NEON_COLORS.length]}88`
                            }} 
                        />
                        <span className="text-[10px] font-bold uppercase text-white/50 tracking-tight">{entry.device}</span>
                        <span className="text-[10px] font-black text-white">{entry.count}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LoginActivityChart;
