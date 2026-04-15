import React, { useState, useEffect } from 'react';
import sessionService from '../../services/sessionService';
import {
    Users,
    BarChart3,
    UserCheck,
    Clock,
    Smartphone,
    Tablet,
    Monitor,
    RefreshCw,
    Activity,
    Globe,
    Zap,
    Cpu,
    Target
} from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { motion } from 'framer-motion';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const WebsiteVisits = () => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(new Date());

    const fetchAnalytics = async () => {
        try {
            setError(null);
            const response = await sessionService.getSessionAnalytics(7);
            setAnalytics(response.data);
            setLastUpdate(new Date());
            setLoading(false);
        } catch (err) {
            console.error('Error fetching analytics:', err);
            setError('Global telemetry uplink failure detected.');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
        const interval = setInterval(fetchAnalytics, 30000);
        return () => clearInterval(interval);
    }, []);

    const chartData = analytics ? {
        labels: analytics.daily_sessions.map(d => {
            const date = new Date(d.date);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
        }),
        datasets: [
            {
                label: 'Signal Intensity',
                data: analytics.daily_sessions.map(d => d.count),
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(198, 167, 94, 0.05)',
                tension: 0.5,
                fill: true,
                pointBackgroundColor: '#3B82F6',
                pointBorderColor: '#0B0B0B',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6,
                borderWidth: 3
            }
        ]
    } : null;

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#0B0B0B',
                titleColor: '#3B82F6',
                bodyColor: '#FFF',
                titleFont: { family: 'Inter', weight: '900', size: 10 },
                bodyFont: { family: 'Inter', weight: '700', size: 11 },
                padding: 16,
                borderColor: 'rgba(198, 167, 94, 0.2)',
                borderWidth: 1,
                displayColors: false,
                callbacks: {
                    label: (it) => `AMPLITUDE: ${it.raw} UNITS`
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: { color: '#333', font: { family: 'Inter', weight: '900', size: 9 }, padding: 10 },
                grid: { color: 'rgba(255,255,255,0.02)', drawBorder: false }
            },
            x: {
                ticks: { color: '#333', font: { family: 'Inter', weight: '900', size: 9 }, padding: 10 },
                grid: { display: false }
            }
        }
    };

    if (loading && !analytics) {
        return (
            <div className="h-[600px] flex flex-col items-center justify-center bg-[#0B0B0B] border border-white/5 rounded-[48px] gap-8">
                <div className="relative">
                    <div className="w-20 h-20 rounded-3xl border-2 border-[#3B82F6]/20 animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center text-[#3B82F6]">
                        <Globe size={32} className="animate-pulse" />
                    </div>
                </div>
                <div className="text-[11px] font-black text-[#444] uppercase tracking-[0.4em] italic animate-pulse">Establishing Telemetry Link...</div>
            </div>
        );
    }

    return (
        <div className="space-y-12">
            {/* ── Enterprise Header ── */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 px-4">
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 flex items-center justify-center text-[#3B82F6] shadow-xl">
                            <Globe size={24} />
                        </div>
                        <div className="h-px w-12 bg-white/5" />
                        <div className="text-[10px] font-black text-[#333] uppercase tracking-[0.4em] italic">Real-Time Grid Observation</div>
                    </div>
                    <h2 className="text-[36px] font-black text-white italic tracking-tighter leading-none">Global Pulse</h2>
                    <p className="text-[13px] font-medium text-[#666] leading-relaxed italic max-w-lg">Monitoring high-velocity temporal engagement and cross-sector traffic amplitude across the enterprise network.</p>
                </div>
                <div className="flex items-center gap-5">
                    <div className="text-right">
                        <div className="text-[9px] font-black text-[#222] uppercase tracking-[0.2em] italic mb-1">Tactical Synchronization</div>
                        <div className="text-[11px] font-black text-white italic tracking-widest">{lastUpdate.toLocaleTimeString([], { hour12: false })}</div>
                    </div>
                    <button
                        onClick={fetchAnalytics}
                        className="w-14 h-14 rounded-2xl bg-[#111111] border border-white/5 flex items-center justify-center text-[#3B82F6] hover:border-[#3B82F6]/40 transition-all shadow-2xl active:scale-95 group"
                    >
                        <RefreshCw size={20} className="group-hover:rotate-180 transition-transform duration-700" />
                    </button>
                </div>
            </div>

            {/* ── Stats Grid ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                {[
                    { label: 'Signal Active', val: analytics?.active_sessions, icon: Activity, color: '#10B981' },
                    { label: 'Total Amplitude', val: analytics?.total_sessions, icon: BarChart3, color: '#3B82F6' },
                    { label: 'Unique Vectors', val: analytics?.unique_users, icon: UserCheck, color: '#3B82F6' },
                    { label: 'Mean Resonance', val: `${Math.floor((analytics?.avg_session_duration || 0) / 60)}m`, icon: Clock, color: '#8B5CF6' }
                ].map((stat, i) => (
                    <div key={i} className="bg-[#111111] border border-white/5 rounded-[32px] p-8 relative overflow-hidden group hover:border-white/10 transition-all shadow-2xl">
                        <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform duration-1000">
                            <stat.icon size={120} style={{ color: stat.color }} />
                        </div>
                        <div className="flex items-start justify-between mb-8">
                            <div
                                className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner"
                                style={{ backgroundColor: `${stat.color}10`, border: `1px solid ${stat.color}20`, color: stat.color }}
                            >
                                <stat.icon size={20} className={i === 0 ? 'animate-pulse' : ''} />
                            </div>
                        </div>
                        <div className="relative z-10">
                            <div className="text-[10px] font-black text-[#333] uppercase tracking-[0.4em] italic mb-2 leading-none">{stat.label}</div>
                            <div className="text-[34px] font-black text-white italic tracking-tighter group-hover:text-white transition-colors">{stat.val}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Visualization Vessel ── */}
            <div className="bg-[#0B0B0B] border border-white/5 rounded-[48px] p-12 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-[0.02] text-white">
                    <Target size={120} />
                </div>
                <div className="flex items-center justify-between mb-12 border-b border-white/[0.03] pb-10 relative z-10">
                    <div>
                        <h4 className="text-[18px] font-black text-white uppercase tracking-tighter italic">Signal Trajectory</h4>
                        <p className="text-[10px] font-black text-[#222] uppercase tracking-[0.4em] italic mt-1 font-mono">Archive Depth: 7 Seasonal Cycles</p>
                    </div>
                    <div className="flex items-center gap-4 px-6 py-2.5 bg-white/[0.02] border border-white/5 rounded-2xl">
                        <div className="w-2 h-2 rounded-full bg-[#3B82F6] shadow-[0_0_10px_#3B82F6]" />
                        <span className="text-[9px] font-black text-white/40 uppercase tracking-[0.3em] italic">Telemetry Stream: NOMINAL</span>
                    </div>
                </div>
                <div className="h-[400px] relative z-10 scale-[1.02]">
                    {chartData && <Line data={chartData} options={chartOptions} />}
                </div>
            </div>

            {/* ── Device Vector Breakdown ── */}
            {analytics?.device_breakdown && (
                <div className="bg-[#111111] border border-white/5 rounded-[40px] p-10 shadow-2xl">
                    <div className="flex items-center gap-4 mb-10">
                        <Cpu size={18} className="text-[#3B82F6]" />
                        <h4 className="text-[14px] font-black text-white uppercase tracking-[0.4em] italic">Origin Vector Distribution</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {analytics.device_breakdown.map((device, index) => (
                            <div key={index} className="flex items-center gap-6 p-6 bg-[#0B0B0B] border border-white/5 rounded-3xl hover:border-[#3B82F6]/30 transition-all group/device">
                                <div className="w-14 h-14 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-[#222] group-hover/device:text-[#3B82F6] group-hover/device:scale-110 transition-all">
                                    {device.device_type === 'mobile' ? <Smartphone size={24} /> :
                                        device.device_type === 'tablet' ? <Tablet size={24} /> :
                                            <Monitor size={24} />}
                                </div>
                                <div className="space-y-1">
                                    <div className="text-[12px] font-black text-white capitalize italic tracking-widest">{device.device_type || 'Unknown Vector'}</div>
                                    <div className="text-[11px] font-black text-[#222] uppercase tracking-[0.4em] font-mono leading-none">{device.count} Units Tracked</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default WebsiteVisits;
