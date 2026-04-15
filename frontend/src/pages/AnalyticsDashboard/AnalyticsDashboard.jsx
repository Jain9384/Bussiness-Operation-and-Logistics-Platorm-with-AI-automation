import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
    ComposedChart, Line
} from 'recharts';
import {
    TrendingUp, Package, AlertTriangle, CheckCircle2,
    Activity, Zap, ShieldAlert,
    History, Map as MapIcon, Clock, 
    Brain, ArrowRight, Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import './AnalyticsDashboard.css';
import { useRealtimeDashboard } from '../../hooks/useRealtimeDashboard';
import LogisticsDelayMap from './LogisticsDelayMap';
import DashboardSkeleton from './DashboardSkeleton';

// Cache for memoized components
const MemoAreaChart = React.memo(({ data, color }) => (
    <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <defs><linearGradient id={`colorRev-${color}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={color} stopOpacity={0.3} /><stop offset="95%" stopColor={color} stopOpacity={0} /></linearGradient></defs>
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#666', fontSize: 10 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#666', fontSize: 10 }} />
            <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '12px' }} />
            <Area type="monotone" dataKey="revenue" stroke={color} strokeWidth={3} fillOpacity={1} fill={`url(#colorRev-${color})`} />
        </AreaChart>
    </ResponsiveContainer>
));

const MemoBarChart = React.memo(({ data, color }) => (
    <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
            <XAxis dataKey="month" hide />
            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '12px' }} />
            <Bar dataKey="count" fill={color} radius={[4, 4, 0, 0]} />
        </BarChart>
    </ResponsiveContainer>
));

// Fix Leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const AnalyticsDashboard = () => {
    const [timeRange, setTimeRange] = useState('month');
    const [activeInsightModule, setActiveInsightModule] = useState('all');
    const [bulkData, setBulkData] = useState(null);
    const [isBulkLoading, setIsBulkLoading] = useState(true);
    const [loginRange, setLoginRange] = useState('30d');

    const [loginHeatmapData, setLoginHeatmapData] = useState(null);
    const [loginStatus, setLoginStatus] = useState('connecting');

    // Initial Bulk Hydration
    useEffect(() => {
        let isMounted = true;
        const fetchBulkData = async () => {
            try {
                const res = await axios.get('/api/dashboard/bulk');
                if (res.data.success && isMounted) {
                    setBulkData(res.data.data);
                    setIsBulkLoading(false);
                }
            } catch (err) {
                console.error("[Dashboard] Bulk fetch failed:", err);
                if (isMounted) setIsBulkLoading(false);
            }
        };
        fetchBulkData();
        return () => { isMounted = false; };
    }, []);
    
    // 1. Hook-based Decentralized Data Fetching
    const { data: salesData, status: salesStatus } = useRealtimeDashboard('sales', bulkData?.sales, isBulkLoading);
    const { data: activityData, status: activityStatus } = useRealtimeDashboard('activity', bulkData?.activity, isBulkLoading);
    const { data: geoHeatmapData, status: geoStatus } = useRealtimeDashboard('geo_risks', bulkData?.geo_risks, isBulkLoading);
    // Custom login fetch to handle ranges
    useEffect(() => {
        let isMounted = true;
        const fetchLoginData = async () => {
            try {
                // Use bulk data for initial hydrate if available
                if (isBulkLoading && bulkData?.login_activity && loginHeatmapData === null) {
                    const sanitized = (bulkData.login_activity || []).map(d => ({
                        ...d, count: Number(d.count || 0)
                    }));
                    setLoginHeatmapData(sanitized);
                    return;
                }

                const res = await axios.get(`/api/dashboard/login_activity?range=${loginRange}`);
                if (res.data && isMounted) {
                    const days = loginRange === '7d' ? 7 : 30;
                    const dateMap = {};
                    
                    // Pre-fill with zeros for the entire range
                    for (let i = 0; i < days; i++) {
                        const d = new Date();
                        d.setDate(d.getDate() - i);
                        const dateStr = d.toISOString().split('T')[0];
                        dateMap[dateStr] = 0;
                    }

                    // Fill in actual counts
                    if (Array.isArray(res.data)) {
                        res.data.forEach(item => {
                            if (item.date) {
                                // Extract just YYYY-MM-DD from the date key
                                const key = item.date.split('T')[0];
                                dateMap[key] = Number(item.count || 0);
                            }
                        });
                    }

                    // Convert map back to sorted array
                    const sanitized = Object.keys(dateMap).sort().map(date => ({
                        date,
                        count: dateMap[date]
                    }));

                    setLoginHeatmapData(sanitized);
                    setLoginStatus('live');
                }
            } catch (err) {
                console.error("Login data fetch failed:", err);
            }
        };
        fetchLoginData();
        return () => { isMounted = false; };
    }, [loginRange]);

    const { data: inventoryData, status: inventoryStatus } = useRealtimeDashboard('inventory', bulkData?.inventory, isBulkLoading);
    const { data: logisticsHeatmapData, status: logisticsStatus } = useRealtimeDashboard('logistics', bulkData?.logistics, isBulkLoading);
    const { data: bottlenecks, status: bottleneckStatus } = useRealtimeDashboard('bottlenecks', bulkData?.bottlenecks, isBulkLoading);
    const { data: engagementData, status: engagementStatus } = useRealtimeDashboard('module_engagement', bulkData?.module_engagement, isBulkLoading);
    const { data: risks, status: riskStatus } = useRealtimeDashboard('risks', bulkData?.risks, isBulkLoading);

    const [aiInsights, setAiInsights] = useState({
        insight: "Analyzing real-time operational data...",
        prediction: "Calculating predictive trends...",
        action: "Waiting for data feed..."
    });

    // 2. AI Intelligence Feed
    useEffect(() => {
        let isMounted = true;
        const fetchAIIntelligence = async () => {
            try {
                const res = await axios.get('/api/dashboard/ai_engine');
                if (res.data.success && isMounted) {
                    setAiInsights(res.data.data);
                }
            } catch (err) {
                console.error("[Dashboard] AI Engine Fetch Failed:", err);
            }
        };

        fetchAIIntelligence();
        const interval = setInterval(fetchAIIntelligence, 60000); // Refresh AI insights every 60s
        return () => { isMounted = false; clearInterval(interval); };
    }, []);
    
    // Keep internal KPI logic or fetch from a centralized stats hook if needed
    // For now, I'll derive some KPI mock stats from sales if needed or keep existing kpi Res logic
    // Actually, I'll use a specific hook for KPIs too if requested, but I'll stick to the 9 modules first.
    const { data: kpisData } = useRealtimeDashboard('sales'); // Placeholder or separate kpi module

    const mapRef = useRef(null);
    const leafletMap = useRef(null);
    const markersLayer = useRef(null);

    // Initial loading indicator (if all modules are null)
    const isGlobalLoading = !salesData && !geoHeatmapData && !risks;

    useEffect(() => {
        if (!mapRef.current || !geoHeatmapData) return;
        
        if (!leafletMap.current) {
            leafletMap.current = L.map(mapRef.current, {
                zoomControl: false,
                scrollWheelZoom: false,
                attributionControl: false
            }).setView([12.97, 80.24], 11);

            L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(leafletMap.current);
            markersLayer.current = L.layerGroup().addTo(leafletMap.current);
        }

        markersLayer.current.clearLayers();
        
        if (geoHeatmapData.length > 0) {
            const group = L.featureGroup();
            geoHeatmapData.forEach(point => {
                const lat = parseFloat(point.lat);
                const lng = parseFloat(point.lng);
                if (!isNaN(lat) && !isNaN(lng)) {
                    L.circleMarker([lat, lng], {
                        radius: 8,
                        color: '#EF4444',
                        fillColor: '#EF4444',
                        fillOpacity: 0.5,
                        weight: 2
                    }).bindPopup(`
                        <div style="color: black; font-family: sans-serif; padding: 5px;">
                            <strong style="display: block; margin-bottom: 4px;">Risk Zone</strong>
                            <span>Intensity: ${parseFloat(point.risk_score || 0).toFixed(1)}%</span>
                        </div>
                    `).addTo(markersLayer.current).addTo(group);
                }
            });
            if (group.getLayers().length > 0) {
                leafletMap.current.fitBounds(group.getBounds(), { padding: [20, 20] });
            }
        }
    }, [geoHeatmapData]);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100, damping: 12 } }
    };

    if (isBulkLoading) {
        return <DashboardSkeleton />;
    }

    return (
        <motion.div className="app-wrapper" variants={containerVariants} initial="hidden" animate="visible">
            {/* Header */}
            <header className="analytics-header">
                <div className="header-left">
                    <h1 className="text-3xl font-black tracking-tight text-white m-0">
                        Operational <span className="text-[#3B82F6]">Intelligence</span>
                    </h1>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-gray-400 text-sm">Real-time performance metrics and predictive insights</p>
                        <div className="flex items-center gap-1 bg-[#10B98115] px-2 py-0.5 rounded-full border border-[#10B98130]">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                            <span className="text-[10px] font-bold text-[#10B981] uppercase tracking-wider">Live Sync</span>
                        </div>
                    </div>
                </div>
                <div className="header-right">
                    <div className="time-selector">
                        {['Today', 'Week', 'Month'].map((range) => (
                            <button
                                key={range}
                                onClick={() => setTimeRange(range.toLowerCase())}
                                className={`range-btn ${timeRange === range.toLowerCase() ? 'active' : ''}`}
                            >
                                {range}
                            </button>
                        ))}
                    </div>
                </div>
            </header>

            <div className="dashboard-grid">

                {/* 1. KPIs */}
                <div className="col-3">
                    <StatCard 
                        title="Live Revenue" 
                        value={salesData ? `₹${salesData.reduce((s, d) => s + parseFloat(d.revenue), 0).toLocaleString()}` : "Calculating..."} 
                        trend={salesStatus === 'live' ? "PUSH" : "POLL"} 
                        icon={TrendingUp} 
                        color="#10B981" 
                        variants={itemVariants} 
                    />
                </div>
                <div className="col-3">
                    <StatCard 
                        title="Active Inventory" 
                        value={inventoryData ? inventoryData.length : "..."} 
                        trend="Real-time" 
                        icon={Package} 
                        color="#3B82F6" 
                        variants={itemVariants} 
                    />
                </div>
                <div className="col-3">
                    <StatCard 
                        title="Fulfillment" 
                        value="98.2%" 
                        trend="Stable" 
                        icon={CheckCircle2} 
                        color="#3B82F6" 
                        variants={itemVariants} 
                    />
                </div>
                <div className="col-3">
                    <StatCard 
                        title="Risk Alerts" 
                        value={risks ? risks.length : "0"} 
                        trend="Critical" 
                        icon={ShieldAlert} 
                        color="#EF4444" 
                        variants={itemVariants} 
                    />
                </div>

                {/* 2. AI Insights */}
                <div className="col-12">
                    <motion.div className="card ai-panel" variants={itemVariants}>
                        <div className="card-header">
                            <div className="header-info">
                                <div className="flex items-center gap-2">
                                    <Brain size={20} className="text-[#3B82F6]" />
                                    <h3>AI Action Engine</h3>
                                </div>
                                <span>Gemini-powered operational intelligence</span>
                            </div>
                        </div>
                        <div className="ai-content grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                            <div className="ai-card insight"><div className="ai-badge">INSIGHT</div><p>{aiInsights.insight}</p></div>
                            <div className="ai-card prediction"><div className="ai-badge">PREDICTION</div><p>{aiInsights.prediction}</p></div>
                            <div className="ai-card action">
                                <div className="ai-badge">ACTION</div>
                                <p>{aiInsights.action}</p>
                                <button className="execute-btn mt-auto">Execute Optimization <ArrowRight size={14} /></button>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* 4. Geographic Heatmap */}
                <div className="col-12">
                    <motion.div className="card" variants={itemVariants}>
                        <div className="card-header">
                            <div className="header-info">
                                <div className="flex items-center gap-2">
                                    <h3>Geographic Risk Heatmap</h3>
                                    {geoStatus === 'live' && <div className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />}
                                </div>
                                <span>High-intensity operational risk zones</span>
                            </div>
                            <MapIcon size={20} className="text-[#EF4444]" />
                        </div>
                        <div className="heatmap-wrapper relative mt-2">
                            <div ref={mapRef} style={{ height: '100%', width: '100%', borderRadius: '12px' }} />
                            {(!geoHeatmapData || geoHeatmapData.length === 0) && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0f1115]/80 text-[#888] font-semibold tracking-wide z-[1000] rounded-xl">
                                    <Loader2 className="animate-spin mb-2" />
                                    Waiting for live risk data...
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>

                {/* 5. Login Activity Chart (Modernized) */}
                <div className="col-6">
                    <motion.div className="card" variants={itemVariants}>
                        <div className="card-header">
                            <div className="header-info">
                                <h3>Login Activity Trends</h3>
                                <div className="flex gap-4 mt-1">
                                    <div className="insight-stat">
                                        <span className="text-[10px] text-gray-500 uppercase">Total Logins</span>
                                        <div className="text-sm font-bold m-0">
                                            {loginStatus === 'live' && loginHeatmapData ? loginHeatmapData.reduce((s, d) => s + Number(d.count || 0), 0) : '...'}
                                        </div>
                                    </div>
                                    <div className="insight-stat">
                                        <span className="text-[10px] text-gray-500 uppercase">Peak Logins</span>
                                        <div className="text-sm font-bold m-0">
                                            {loginStatus === 'live' && loginHeatmapData ? Math.max(...loginHeatmapData.map(d => Number(d.count || 0)), 0) : '...'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex bg-[#ffffff05] rounded-lg p-1 border border-[#ffffff05]">
                                    {['7d', '30d'].map(r => (
                                        <button 
                                            key={r}
                                            onClick={() => setLoginRange(r)}
                                            className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all ${loginRange === r ? 'bg-[#3B82F6] text-black shadow-lg shadow-[#3B82F6]30' : 'text-gray-500 hover:text-gray-300'}`}
                                        >
                                            {r.toUpperCase()}
                                        </button>
                                    ))}
                                </div>
                                <Activity size={18} className="text-[#3B82F6]" />
                            </div>
                        </div>

                        <div className="chart-wrapper mt-4 relative">
                            {!loginHeatmapData || loginHeatmapData.length === 0 ? (
                                <div className="h-[200px] flex flex-col items-center justify-center text-[#555] bg-[#ffffff02] rounded-xl border border-[#ffffff05]">
                                    <Clock size={32} className="mb-2 opacity-20" />
                                    <p className="text-xs font-semibold uppercase tracking-widest">No login activity recorded</p>
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height={220}>
                                    <AreaChart data={loginHeatmapData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorLogin" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <XAxis 
                                            dataKey="date" 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{ fill: '#666', fontSize: 10 }}
                                            tickFormatter={(str) => {
                                                const date = new Date(str);
                                                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                                            }}
                                        />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#666', fontSize: 10 }} />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '12px' }}
                                            itemStyle={{ color: '#3B82F6' }}
                                            labelStyle={{ color: '#fff', marginBottom: '4px' }}
                                            labelFormatter={(label) => new Date(label).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                                        />
                                        <Area 
                                            type="monotone" 
                                            dataKey="count" 
                                            stroke="#3B82F6" 
                                            strokeWidth={3} 
                                            fillOpacity={1} 
                                            fill="url(#colorLogin)" 
                                            animationDuration={1500}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </motion.div>
                </div>

                {/* 6. Sales Chart */}
                <div className="col-6">
                    <motion.div className="card" variants={itemVariants}>
                        <div className="card-header">
                            <div className="header-info"><h3>Sales Overview</h3><span>Revenue trends</span></div>
                            <TrendingUp size={20} className="text-[#10B981]" />
                        </div>
                        <div className="chart-wrapper mt-4">
                            {!salesData ? (
                                <div className="h-full w-full bg-[#ffffff05] rounded-xl animate-pulse" />
                            ) : (
                                <MemoAreaChart data={salesData} color="#10B981" />
                            )}
                        </div>
                    </motion.div>
                </div>

                {/* 8. Logistics Delay Heatmap */}
                <div className="col-12">
                    <motion.div className="card" variants={itemVariants}>
                        <div className="card-header">
                            <div className="header-info">
                                <h3>Logistics Delay Analytics</h3>
                                <span>Real-time supply chain bottlenecks</span>
                            </div>
                            <Activity size={20} className="text-[#EF4444]" />
                        </div>
                        <div className="heatmap-wrapper relative mt-2">
                            <LogisticsDelayMap data={logisticsHeatmapData} />
                            {(!logisticsHeatmapData || logisticsHeatmapData.length === 0) && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0f1115]/80 text-[#888] font-semibold tracking-wide z-[1000] rounded-xl">
                                    <Loader2 className="animate-spin mb-2" />
                                    Synchronizing logistics data...
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>

                {/* Bottlenecks & Monthly */}
                <div className="col-6">
                    <motion.div className="card" variants={itemVariants}>
                        <div className="card-header">
                            <div className="header-info"><h3>Monthly Activity</h3><span>Volumes</span></div>
                            <History size={20} className="text-gray-500" />
                        </div>
                        <div className="chart-wrapper mt-4">
                            {!activityData ? (
                                <div className="h-full w-full bg-[#ffffff05] rounded-xl animate-pulse" />
                            ) : (
                                <MemoBarChart data={activityData} color="#3B82F6" />
                            )}
                        </div>
                    </motion.div>
                </div>

                <div className="col-6">
                    <motion.div className="card" variants={itemVariants}>
                        <div className="card-header">
                            <div className="header-info"><h3>Critical Bottlenecks</h3><span>High latency processes</span></div>
                            <Zap size={20} className="text-[#EF4444]" />
                        </div>
                        <div className="bottleneck-list mt-4">
                            {!bottlenecks ? (
                                <div className="space-y-4">
                                    {[1,2,3].map(i => <div key={i} className="h-10 bg-[#ffffff05] rounded animate-pulse" />)}
                                </div>
                            ) : (
                                bottlenecks.map((b, i) => (
                                    <div key={i} className="list-item flex flex-col mb-4">
                                        <div className="flex justify-between text-xs font-bold mb-1">
                                            <span>{b.process_name}</span>
                                            <span className="text-[#EF4444]">{b.queue_depth} depth</span>
                                        </div>
                                        <div className="w-full h-1 bg-[#222] rounded-full overflow-hidden">
                                            <div className="h-full bg-[#EF4444]" style={{ width: `${Math.min(b.queue_depth * 2, 100)}%` }} />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </motion.div>
                </div>

                {/* Inventory & Risks */}
                <div className="col-6">
                    <motion.div className="card" variants={itemVariants}>
                        <div className="card-header">
                            <div className="header-info"><h3>Inventory Pressure</h3><span>Stock monitoring</span></div>
                            <Package size={20} className="text-[#3B82F6]" />
                        </div>
                        <div className="chart-wrapper mt-4">
                            {!inventoryData ? (
                                <div className="h-full w-full bg-[#ffffff05] rounded-xl animate-pulse" />
                            ) : (
                                <div className="space-y-4">
                                    {inventoryData.slice(0, 5).map((item, idx) => (
                                        <div key={idx} className="flex flex-col">
                                            <div className="flex justify-between text-[10px] uppercase font-bold text-gray-500 mb-1">
                                                <span>{item.product_name}</span>
                                                <span className={item.stock_level < item.reorder_point ? "text-[#EF4444]" : "text-[#10B981]"}>
                                                    {item.stock_level} / {item.reorder_point}
                                                </span>
                                            </div>
                                            <div className="w-full h-1.5 bg-[#111] rounded-full overflow-hidden">
                                                <div 
                                                    className={`h-full ${item.stock_level < item.reorder_point ? "bg-[#EF4444]" : "bg-[#10B981]"}`} 
                                                    style={{ width: `${Math.min((item.stock_level / item.reorder_point) * 100, 100)}%` }} 
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>

                <div className="col-6">
                    <motion.div className="card" variants={itemVariants}>
                        <div className="card-header">
                            <div className="header-info"><h3>Operational Risks</h3><span>Critical status monitoring</span></div>
                            <AlertTriangle size={20} className="text-[#EF4444]" />
                        </div>
                        <div className="risk-list mt-4 overflow-y-auto" style={{ maxHeight: '200px' }}>
                            {!risks ? (
                                <div className="space-y-2">
                                    {[1,2,3].map(i => <div key={i} className="h-12 bg-[#ffffff05] rounded animate-pulse" />)}
                                </div>
                            ) : (
                                risks.map((risk, idx) => (
                                    <div key={idx} className="list-item flex items-center gap-3 py-2 border-b border-[#222]">
                                        <div className={`w-1.5 h-1.5 rounded-full ${risk.severity === 'Critical' ? 'bg-[#EF4444]' : 'bg-[#3B82F6]'}`} />
                                        <div>
                                            <p className="m-0 text-xs font-bold text-white uppercase">{risk.alert_type}</p>
                                            <p className="m-0 text-[10px] text-gray-500">{risk.message}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </motion.div>
                </div>

            </div>
        </motion.div>
    );
};

const StatCard = ({ title, value, trend, icon: Icon, color, variants }) => (
    <motion.div className="card kpi-card flex flex-col justify-center h-[65px]" variants={variants}>
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${color}15`, color: color }}>
                <Icon size={20} />
            </div>
            <div>
                <span className="text-[#888] text-[0.85rem] font-semibold block">{title}</span>
                <div className="flex items-baseline gap-2 mt-1">
                    <h2 className="text-xl font-black m-0">{value}</h2>
                    <span className="text-[0.7rem] font-bold px-1.5 py-0.5 rounded-md" style={{ color: trend === 'PUSH' ? '#10B981' : '#3B82F6', backgroundColor: trend === 'PUSH' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(201, 162, 39, 0.1)' }}>{trend}</span>
                </div>
            </div>
        </div>
    </motion.div>
);

export default AnalyticsDashboard;
