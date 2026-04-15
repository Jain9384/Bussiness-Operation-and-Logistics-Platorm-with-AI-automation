import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    Cell
} from 'recharts';
import { Layers, Activity, Users, Clock, Zap, Shield, Box, Smartphone, Monitor, Globe } from 'lucide-react';

const NEON_COLORS = ['#a855f7', '#22d3ee', '#ec4899', '#fbbf24', '#10b981', '#f43f5e'];

const SystemUsageChart = ({ data, neon = false }) => {
    if (!data) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-white/20">
                <Layers size={48} className="mb-2 opacity-20" />
                <p className="text-xs uppercase font-bold tracking-widest">No usage data</p>
            </div>
        );
    }

    const { 
        moduleUsage = [], 
        dailyVisits = [], 
        activeSessions = 0,
        totalSessions = 0,
        avgSessionDuration = 0,
        topUsers = [],
        autonomousExecutionFrequency = []
    } = data;

    const formatDuration = (seconds) => {
        if (seconds < 60) return `${seconds}s`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
        return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
    };

    return (
        <div className="h-full flex flex-col gap-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/5 pr-6">
                    <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                        <Activity size={16} />
                    </div>
                    <div>
                        <p className="text-[10px] text-white/30 uppercase font-bold tracking-tight">Avg Session</p>
                        <p className="text-sm font-black text-white">{formatDuration(avgSessionDuration)}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/5 pr-6">
                    <div className="p-2 rounded-xl bg-pink-500/10 text-pink-400">
                        <Users size={16} />
                    </div>
                    <div>
                        <p className="text-[10px] text-white/30 uppercase font-bold tracking-tight">Active Reach</p>
                        <p className="text-sm font-black text-white">{activeSessions} Users</p>
                    </div>
                </div>
            </div>

            {/* Autonomous Execution Frequency */}
            <div className="space-y-4">
                <p className="text-[10px] uppercase font-black text-white/20 tracking-[0.2em] px-1 flex items-center gap-2">
                    <Zap size={10} className="text-blue-400" />
                    Autonomous Intelligence
                </p>
                <div className="grid grid-cols-1 gap-3">
                    {autonomousExecutionFrequency.length > 0 ? (
                        autonomousExecutionFrequency.map((ae, index) => (
                            <div key={index} className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.02] border border-white/5 relative overflow-hidden group">
                                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="flex items-center gap-3 relative z-10">
                                    <div className="p-2 rounded-lg bg-blue-600/10 text-blue-500">
                                        {ae.module === 'InventoryIntelligenceAgent' ? <Box size={14} /> : 
                                         ae.module === 'RiskMonitoringAgent' ? <Shield size={14} /> : <Zap size={14} />}
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-white/80">{ae.module.replace('Agent', '')}</p>
                                        <p className="text-[9px] text-white/30 uppercase font-bold tracking-tighter">Automated Actions</p>
                                    </div>
                                </div>
                                <div className="text-right relative z-10">
                                    <p className="text-sm font-black text-blue-500">{ae.count}</p>
                                    <p className="text-[8px] text-white/20 uppercase font-bold">Executed</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-4 rounded-2xl bg-white/[0.01] border border-dashed border-white/5 text-center">
                            <p className="text-[10px] text-white/20 uppercase font-bold">No autonomous actions recorded</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Module Usage Bar Chart */}
            <div className="flex-1 min-h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={moduleUsage.slice(0, 5)} layout="vertical" margin={{ left: -20, right: 20 }}>
                        <defs>
                            {moduleUsage.slice(0, 5).map((entry, index) => (
                                <linearGradient id={`grad-${index}`} key={index} x1="0" y1="0" x2="1" y2="0">
                                    <stop offset="0%" stopColor={NEON_COLORS[index % NEON_COLORS.length]} stopOpacity={0.2}/>
                                    <stop offset="100%" stopColor={NEON_COLORS[index % NEON_COLORS.length]} stopOpacity={0.8}/>
                                </linearGradient>
                            ))}
                        </defs>
                        <XAxis type="number" hide />
                        <YAxis 
                            dataKey="module" 
                            type="category" 
                            stroke="rgba(255,255,255,0.2)" 
                            tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: 'bold' }}
                            width={100}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(15, 15, 15, 0.9)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '12px',
                                backdropFilter: 'blur(10px)',
                                fontSize: '12px'
                            }}
                            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        />
                        <Bar 
                            dataKey="count" 
                            radius={[0, 10, 10, 0]} 
                            barSize={12}
                        >
                            {moduleUsage.slice(0, 5).map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={`url(#grad-${index})`} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Top Entities Section */}
            <div className="space-y-3">
                <p className="text-[10px] uppercase font-black text-white/20 tracking-[0.2em] mb-2 px-1">Engagement Leaderboard</p>
                {topUsers.slice(0, 3).map((user, index) => (
                    <div 
                        key={index} 
                        className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-all"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center text-[10px] font-black text-white/60">
                                #{index + 1}
                            </div>
                            <div>
                                <p className="text-xs font-bold text-white/80">Operator ID: {user.userId}</p>
                                <p className="text-[9px] text-white/30 uppercase font-bold tracking-tighter">{user.activityCount} total interactions</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/5">
                            <Clock size={10} className="text-cyan-400" />
                            <span className="text-[10px] font-black text-white/60">{formatDuration(user.totalDuration)}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SystemUsageChart;
