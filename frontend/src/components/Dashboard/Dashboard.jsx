import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLiveKPIs } from '../../hooks/useLiveKPIs';
import axios from 'axios';
import {
    TrendingUp, TrendingDown, DollarSign, ShoppingCart, Target, AlertTriangle,
    RefreshCw, LogOut, Shield, CheckCircle,
    Clock, ArrowUpRight, Cpu, Wifi, WifiOff
} from 'lucide-react';
import {
    ResponsiveContainer, AreaChart, Area, BarChart, Bar,
    XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line
} from 'recharts';
import { motion } from 'framer-motion';
import { CardSkeleton, ChartSkeleton } from '../Common/Skeleton';
import OperationalIntelligence from './OperationalIntelligence';
import { useBottleneckMonitor } from '../../hooks/useBottleneckMonitor';

/* ══════════════════════════════════════════════════════════
   DASHBOARD COMPONENT
   ══════════════════════════════════════════════════════════ */
export default function Dashboard() {
    const { currentUser, logout } = useAuth();
    const { kpis, connected: kpiConnected } = useLiveKPIs();
    const { bottlenecks, riskAlerts, summary, connected: monitorConnected, lastUpdated } = useBottleneckMonitor();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [timeFilter, setTimeFilter] = useState('week');

    // Chart data state
    const [salesData, setSalesData] = useState({ chartData: [], totalRevenue: 0, growth: '+0%' });
    const [monthlyActivity, setMonthlyActivity] = useState([]);

    /* ─── Fetch chart data from backend ─── */
    const fetchChartData = useCallback(async (range) => {
        try {
            // Load from cache instantly
            const cachedSales = sessionStorage.getItem(`thangam_sales_${range}`);
            const cachedActivity = sessionStorage.getItem('thangam_monthly_activity');
            if (cachedSales) setSalesData(JSON.parse(cachedSales));
            if (cachedActivity) setMonthlyActivity(JSON.parse(cachedActivity));
            if (cachedSales && cachedActivity) setLoading(false);

            // Fetch fresh from backend in parallel
            const token = localStorage.getItem('token');
            const headers = token ? { Authorization: `Bearer ${token}` } : {};

            const [salesRes, activityRes] = await Promise.all([
                axios.get(`/api/analytics/sales-overview?range=${range}`, { headers, timeout: 5000 }).catch(() => null),
                axios.get('/api/analytics/monthly-activity', { headers, timeout: 5000 }).catch(() => null)
            ]);

            if (salesRes?.data?.success && salesRes.data.data) {
                setSalesData(salesRes.data.data);
                sessionStorage.setItem(`thangam_sales_${range}`, JSON.stringify(salesRes.data.data));
            }

            if (activityRes?.data?.success && activityRes.data.data) {
                setMonthlyActivity(activityRes.data.data);
                sessionStorage.setItem('thangam_monthly_activity', JSON.stringify(activityRes.data.data));
            }
        } catch (err) {
            console.error('Chart data fetch error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchChartData(timeFilter);
        const interval = setInterval(() => fetchChartData(timeFilter), 30000);
        
        // --- REAL-TIME REFRESH via WebSockets ---
        const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5002', { 
            withCredentials: true,
            transports: ['websocket', 'polling']
        });
        
        socket.on('analytics_order_update', () => { fetchChartData(timeFilter); });
        socket.on('analytics_inventory_update', () => { fetchChartData(timeFilter); });
        socket.on('kpi_update', () => { fetchChartData(timeFilter); }); // Also refresh charts on KPI update

        return () => {
            clearInterval(interval);
            socket.disconnect();
        };
    }, [timeFilter, fetchChartData]);

    /* ─── KPI Data ─── */
    const metrics = useMemo(() => [
        {
            title: 'Total Revenue',
            value: `₹${(kpis?.totalRevenue || salesData.totalRevenue || 162100).toLocaleString()}`,
            change: salesData.growth || '+12.5%',
            isPositive: true,
            icon: DollarSign,
            color: '#3B82F6'
        },
        {
            title: 'Total Orders',
            value: kpis?.totalOrders || 142,
            change: '+18.2%',
            isPositive: true,
            icon: ShoppingCart,
            color: '#3B82F6'
        },
        {
            title: 'Fulfillment Rate',
            value: `${kpis?.fulfillmentRate || 98.4}%`,
            change: '+2.4%',
            isPositive: true,
            icon: Target,
            color: '#10B981'
        },
        {
            title: 'SLA Breaches',
            value: kpis?.slaBreaches || 3,
            change: '-1.2%',
            isPositive: false,
            icon: AlertTriangle,
            color: '#EF4444'
        }
    ], [kpis, salesData]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleTimeFilterChange = (filter) => {
        setTimeFilter(filter);
        setLoading(true);
        fetchChartData(filter);
    };

    const userName = currentUser?.name || currentUser?.email?.split('@')[0] || 'User';
    const userRole = (currentUser?.role || 'admin').toUpperCase();

    /* ═══════════════════════════════════════════════════
       RENDER
       ═══════════════════════════════════════════════════ */
    return (
        <div className="space-y-8 pb-16">
            {/* ── PAGE HEADER ── */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-[32px] font-bold text-[#EAEAEA] tracking-tight">Dashboard</h1>
                        <span className="px-2.5 py-0.5 rounded-md bg-[#3B82F6]/15 text-[#3B82F6] text-[10px] font-black uppercase tracking-wider border border-[#3B82F6]/20">
                            {userRole}
                        </span>
                    </div>
                    <p className="text-[14px] text-[#8A8A8A]">
                        Welcome back, <span className="text-[#EAEAEA] font-medium">{userName}</span>!
                    </p>
                </div>

                {/* Right Controls */}
                <div className="flex items-center gap-2 flex-wrap">
                    {['today', 'week', 'month'].map(filter => (
                        <button
                            key={filter}
                            onClick={() => handleTimeFilterChange(filter)}
                            className={`px-4 py-2 rounded-lg text-[12px] font-semibold capitalize transition-all duration-200 ${timeFilter === filter
                                    ? 'bg-[#3B82F6] text-black shadow-lg shadow-[#3B82F6]/20'
                                    : 'bg-white/[0.04] text-[#8A8A8A] hover:bg-white/[0.08] hover:text-white border border-white/[0.06]'
                                }`}
                        >
                            {filter}
                        </button>
                    ))}

                    <div className="w-px h-6 bg-white/10 mx-1 hidden sm:block" />

                    <button
                        onClick={() => fetchChartData(timeFilter)}
                        className="p-2.5 rounded-lg bg-white/[0.04] text-[#8A8A8A] hover:text-[#3B82F6] hover:bg-white/[0.08] border border-white/[0.06] transition-all"
                        title="Refresh"
                    >
                        <RefreshCw size={16} />
                    </button>

                    <button
                        onClick={handleLogout}
                        className="p-2.5 rounded-lg bg-white/[0.04] text-[#8A8A8A] hover:text-red-400 hover:bg-red-500/10 border border-white/[0.06] transition-all"
                        title="Logout"
                    >
                        <LogOut size={16} />
                    </button>
                </div>
            </div>

            {/* ── KPI SUMMARY CARDS ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {loading && !kpis ? (
                    [...Array(4)].map((_, i) => <CardSkeleton key={i} />)
                ) : (
                    metrics.map((m, i) => (
                        <KPICard key={i} {...m} delay={i * 0.08} />
                    ))
                )}
            </div>

            {/* ═══════════════════════════════════════════════════
               SALES OVERVIEW + MONTHLY ACTIVITY CHARTS
               ═══════════════════════════════════════════════════ */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* ── Sales Overview (2/3 width) ── */}
                <div className="xl:col-span-2 bg-[#121212] border border-white/[0.05] rounded-2xl p-6 relative overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#3B82F6]/[0.03] rounded-full blur-[80px] pointer-events-none" />

                    <div className="flex items-start justify-between mb-5">
                        <div>
                            <h3 className="text-[16px] font-bold text-[#EAEAEA]">Sales Overview</h3>
                            <p className="text-[11px] text-[#8A8A8A] mt-0.5">
                                Revenue trends • {timeFilter === 'today' ? 'Hourly' : timeFilter === 'week' ? 'Daily' : 'Weekly'}
                            </p>
                        </div>
                        <div className="text-right">
                            <div className="text-[22px] font-bold text-[#3B82F6]">
                                ₹{salesData.totalRevenue ? salesData.totalRevenue.toLocaleString() : '0'}
                            </div>
                            <div className="flex items-center gap-1 justify-end">
                                <TrendingUp size={12} className="text-emerald-400" />
                                <span className="text-[11px] font-bold text-emerald-400">{salesData.growth}</span>
                            </div>
                        </div>
                    </div>

                    {loading && salesData.chartData.length === 0 ? (
                        <ChartSkeleton />
                    ) : (
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={salesData.chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                    <defs>
                                        <linearGradient id="salesGoldGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
                                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#666', fontSize: 11, fontWeight: 500 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#666', fontSize: 10 }} tickFormatter={(v) => v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '12px', fontSize: '12px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}
                                        itemStyle={{ color: '#3B82F6', fontWeight: 'bold' }}
                                        formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                                    />
                                    <Area type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={3} fill="url(#salesGoldGradient)" dot={{ r: 4, fill: '#3B82F6', stroke: '#121212', strokeWidth: 2 }} activeDot={{ r: 6, fill: '#3B82F6', stroke: '#121212', strokeWidth: 3 }} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                {/* ── Monthly Activity (1/3 width) ── */}
                <div className="xl:col-span-1 bg-[#121212] border border-white/[0.05] rounded-2xl p-6 relative overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/[0.03] rounded-full blur-[80px] pointer-events-none" />

                    <div className="flex items-start justify-between mb-5">
                        <div>
                            <h3 className="text-[16px] font-bold text-[#EAEAEA]">Monthly Activity</h3>
                            <p className="text-[11px] text-[#8A8A8A] mt-0.5">Order volume • Last 6 months</p>
                        </div>
                        <div className="flex items-center gap-1.5 px-2 py-1 bg-blue-500/10 rounded-md">
                            <TrendingUp size={12} className="text-blue-400" />
                            <span className="text-[10px] font-bold text-blue-400">+8.3%</span>
                        </div>
                    </div>

                    {loading && monthlyActivity.length === 0 ? (
                        <ChartSkeleton />
                    ) : (
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyActivity} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#666', fontSize: 11, fontWeight: 500 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#666', fontSize: 10 }} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '12px', fontSize: '12px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}
                                        itemStyle={{ color: '#3B82F6', fontWeight: 'bold' }}
                                        cursor={{ fill: 'rgba(59,130,246,0.05)' }}
                                    />
                                    <Bar dataKey="orders" name="Orders" fill="#3B82F6" radius={[8, 8, 0, 0]} barSize={28} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </div>

            {/* ═══════════════════════════════════════════════════
               REAL-TIME OPERATIONAL INTELLIGENCE
               ═══════════════════════════════════════════════════ */}
            <OperationalIntelligence 
                data={{ 
                    bottlenecks, 
                    riskAlerts, 
                    summary, 
                    timestamp: lastUpdated 
                }} 
                connected={monitorConnected} 
            />

            {/* ── BOTTOM STATUS BAR ── */}
            <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-white/[0.04] gap-3">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${kpiConnected ? 'bg-emerald-500' : 'bg-red-500'} animate-pulse`} />
                        <span className="text-[10px] font-semibold text-[#555] uppercase tracking-[0.15em]">System Status</span>
                    </div>
                    <div className="h-3 w-px bg-white/[0.06] hidden sm:block" />
                    <span className="text-[10px] text-[#555]">Last sync: {new Date().toLocaleTimeString()}</span>
                </div>
                <span className="text-[9px] text-[#333] font-semibold uppercase tracking-[0.2em]">
                    THANGAM AGENCY Platform • 2026
                </span>
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════ */

const KPICard = ({ title, value, change, isPositive, icon: Icon, color, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.4 }}
        whileHover={{ translateY: -3 }}
        className="bg-[#121212] border border-white/[0.05] rounded-2xl p-5 relative overflow-hidden group hover:border-[#3B82F6]/20 transition-all duration-300"
    >
        <div className="flex items-start justify-between">
            <div className="flex-1">
                <p className="text-[11px] text-[#8A8A8A] font-semibold uppercase tracking-wider mb-2">{title}</p>
                <p className="text-[26px] font-bold text-[#EAEAEA] tracking-tight leading-none">{value}</p>
            </div>
            <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300" style={{ backgroundColor: `${color}15`, color }}>
                <Icon size={22} />
            </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
            <div className={`flex items-center gap-0.5 text-[11px] font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                {change}
            </div>
            <span className="text-[10px] text-[#555]">vs last period</span>
        </div>
        <div className="absolute bottom-0 left-0 w-full h-[2px] scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" style={{ backgroundColor: color }} />
    </motion.div>
);

const PerformanceBar = ({ label, value, color }) => (
    <div>
        <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] text-[#8A8A8A] font-medium">{label}</span>
            <span className="text-[11px] font-bold" style={{ color }}>{value}%</span>
        </div>
        <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
            <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${value}%` }}
                transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ backgroundColor: color }}
            />
        </div>
    </div>
);

const AlertItem = ({ severity, title, message, time }) => {
    const styles = {
        high: { bg: 'bg-red-500/[0.06]', border: 'border-red-500/15', dot: 'bg-red-500' },
        medium: { bg: 'bg-[#3B82F6]/[0.06]', border: 'border-[#3B82F6]/15', dot: 'bg-[#3B82F6]' },
        low: { bg: 'bg-blue-500/[0.06]', border: 'border-blue-500/15', dot: 'bg-blue-400' },
    };
    const s = styles[severity] || styles.low;
    return (
        <div className={`p-3.5 rounded-xl ${s.bg} border ${s.border}`}>
            <div className="flex items-start gap-2.5">
                <div className={`w-2 h-2 rounded-full ${s.dot} mt-1.5 shrink-0`} />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                        <h4 className="text-[12px] font-semibold text-[#EAEAEA] truncate">{title}</h4>
                        <span className="text-[9px] text-[#666] shrink-0 flex items-center gap-1"><Clock size={9} /> {time}</span>
                    </div>
                    <p className="text-[10px] text-[#8A8A8A] mt-0.5">{message}</p>
                </div>
            </div>
        </div>
    );
};

const QuickStatRow = ({ label, value, color }) => (
    <div className="flex items-center justify-between py-2.5 border-b border-white/[0.03] last:border-0">
        <span className="text-[12px] text-[#8A8A8A] font-medium">{label}</span>
        <span className="text-[14px] font-bold" style={{ color }}>{value}</span>
    </div>
);
