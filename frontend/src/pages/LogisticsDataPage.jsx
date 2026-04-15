import React, { useState, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import { logisticsAPI, trackingAPI, shipmentsAPI, ordersDataAPI } from '../services/logisticsDataService';
import {
    ShoppingBag, Package, Truck, Download, Search,
    AlertTriangle, CheckCircle, Clock, XCircle, RefreshCw, Activity,
    ChevronUp, ChevronDown, ChevronsUpDown, Globe, MapPin, Gauge
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5002';

/* ── Helpers ──────────────────────────────────────────────────────────────── */
function formatSecondsAgo(s) {
    if (s < 5) return 'just now';
    if (s < 60) return `${s}s ago`;
    return `${Math.floor(s / 60)}m ago`;
}

function SortIcon({ col, sortState }) {
    if (sortState.col !== col) return <ChevronsUpDown size={12} className="ml-1 opacity-30" />;
    return sortState.dir === 'ASC'
        ? <ChevronUp size={12} className="ml-1 text-[#3B82F6]" />
        : <ChevronDown size={12} className="ml-1 text-[#3B82F6]" />;
}

const exportCSV = (data, filename, keys, labels) => {
    const header = labels.join(',');
    const rows = data.map(item => keys.map(k => `"${item[k] || ''}"`).join(',')).join('\n');
    const csv = `${header}\n${rows}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

const DashboardStatCard = ({ title, value, sub, icon: Icon, highlight }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ translateY: -4 }}
        className={`bg-[#121212] border ${highlight ? 'border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.1)]' : 'border-white/[0.05] shadow-xl'} rounded-[12px] p-4 relative overflow-hidden group`}
    >
        <div className="flex items-center justify-between mb-2">
            <div className={`w-10 h-10 rounded-full ${highlight ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-[#D4A017]/10 text-[#D4A017] border border-[#D4A017]/20'} flex items-center justify-center group-hover:scale-110 transition-all duration-300`}>
                <Icon size={20} />
            </div>
            {highlight && (
                <div className="px-3 py-1 bg-red-500/20 text-red-500 rounded-full text-[10px] font-bold uppercase tracking-widest border border-red-500/30 animate-pulse">
                    Anomaly detected
                </div>
            )}
        </div>
        <div>
            <div className="text-[11px] text-[#A0A0A0] font-medium mb-0.5 uppercase tracking-wider">{title}</div>
            <div className="text-[24px] font-bold text-[#EAEAEA] tracking-tight">{value}</div>
            {sub && <div className="text-[10px] text-[#666] mt-0.5 font-medium">{sub}</div>}
        </div>
        <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#D4A017]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </motion.div>
);

const TH = ({ label, col, sortState, onSort }) => (
    <th
        onClick={() => onSort(col)}
        className="px-6 py-4 text-[11px] font-bold text-[#666] uppercase tracking-[0.1em] cursor-pointer hover:text-[#D4A017] transition-colors select-none"
    >
        <div className="flex items-center">
            {label}
            <SortIcon col={col} sortState={sortState} />
        </div>
    </th>
);

const LogisticsDataPage = () => {
    const [activeTab, setActiveTab] = useState('tracking');
    const [logisticsRows, setLogisticsRows] = useState([]);
    const [trackingRows, setTrackingRows] = useState([]);
    const [shipmentRows, setShipmentRows] = useState([]);
    const [orderRows, setOrderRows] = useState([]);
    const [kpis, setKpis] = useState(null);
    const [connected, setConnected] = useState(false);
    const [secondsAgo, setSecondsAgo] = useState(0);
    const [loading, setLoading] = useState(false);

    // Filters & Sort
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [sort, setSort] = useState({ col: 'updated_at', dir: 'DESC' });

    const socketRef = useRef(null);

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            // Fetch multiple sources independently to ensure dashboard resilience
            const fetchLogistics = async () => {
                try {
                    const l = await logisticsAPI.getAll({ search, status: statusFilter, sort: sort.col, dir: sort.dir });
                    setLogisticsRows(l.data.data || []);
                    setKpis(l.data.kpis);
                } catch (err) { console.error('Logistics fetch error:', err); }
            };

            const fetchTracking = async () => {
                try {
                    const t = await trackingAPI.getAll({ limit: 50 });
                    setTrackingRows(t.data.data || []);
                } catch (err) { console.error('Tracking fetch error:', err); }
            };

            const fetchShipments = async () => {
                try {
                    const s = await shipmentsAPI.getAll({ limit: 50 });
                    setShipmentRows(s.data.data || []);
                } catch (err) { console.error('Shipments fetch error:', err); }
            };

            const fetchOrders = async () => {
                try {
                    const o = await ordersDataAPI.getAll({ limit: 50 });
                    setOrderRows(o.data.data || []);
                } catch (err) { console.error('Orders-Data fetch error:', err); }
            };

            await Promise.all([fetchLogistics(), fetchTracking(), fetchShipments(), fetchOrders()]);
        } catch (err) {
            console.error('Fetch all error:', err);
        } finally {
            setLoading(false);
        }
    }, [search, statusFilter, sort]);

    useEffect(() => {
        fetchAll();
        const socket = io(SOCKET_URL, { transports: ['websocket'] });
        socketRef.current = socket;
        socket.on('connect', () => { setConnected(true); setSecondsAgo(0); });
        socket.on('disconnect', () => setConnected(false));
        socket.on('logistics_update', () => {
            setSecondsAgo(0);
            fetchAll();
        });
        const timer = setInterval(() => setSecondsAgo(s => s + 1), 1000);
        return () => { socket.disconnect(); clearInterval(timer); };
    }, [fetchAll]);

    const handleSort = (col) => {
        setSort(prev => ({ col, dir: prev.col === col && prev.dir === 'DESC' ? 'ASC' : 'DESC' }));
    };

    const handleExport = () => {
        if (activeTab === 'tracking') {
            exportCSV(logisticsRows, 'tracking_intelligence.csv', ['tracking_id', 'origin', 'destination', 'weight', 'status'], ['ID', 'Origin', 'Destination', 'Weight', 'Status']);
        } else if (activeTab === 'fleet') {
            exportCSV(logisticsRows, 'fleet_telemetry.csv', ['driver_name', 'vehicle_id', 'current_location', 'status'], ['Driver', 'Vehicle', 'Location', 'Status']);
        } else {
            exportCSV(logisticsRows, 'supply_ledger.csv', ['order_id', 'status', 'risk_level'], ['Order ID', 'Status', 'Risk']);
        }
    };

    return (
        <div className="space-y-8 bg-[#0B0B0B] min-h-screen text-[#EAEAEA] p-2 md:p-1">
            {/* ── Header ── */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2 border-b border-white/[0.05]">
                <div>
                    <h1 className="text-[32px] font-bold text-white tracking-tight flex items-center gap-3">
                        <span className="w-2 h-8 bg-[#D4A017] rounded-full inline-block" />
                        Logistics Intelligence
                    </h1>
                    <p className="text-[14px] text-[#A0A0A0] mt-1 ml-5">Predictive global telemetry and routing hub</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-[8px] border ${connected ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-500' : 'bg-red-500/5 border-red-500/20 text-red-500'}`}>
                        <div className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                        <span className="text-[11px] font-bold uppercase tracking-[0.1em]">{connected ? 'Live Data Feed' : 'Offline'} · {formatSecondsAgo(secondsAgo)}</span>
                    </div>
                    <button onClick={fetchAll} className="p-3 bg-white/[0.03] border border-white/[0.05] rounded-[10px] text-[#A0A0A0] hover:text-[#D4A017] hover:border-[#D4A017]/30 transition-all">
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </header>

            {/* ── KPI Grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <DashboardStatCard title="Tracking Records" value={kpis?.trackingRecords ?? 0} sub="Active shipments in transit" icon={Globe} />
                <DashboardStatCard title="Anomalies Flagged" value={kpis?.anomaliesFlagged ?? 0} sub="Risk alerts requiring action" icon={AlertTriangle} highlight={(kpis?.anomaliesFlagged ?? 0) > 0} />
                <DashboardStatCard title="Fleet Deployment" value={kpis?.fleetDeployment ?? 0} sub="Active drivers on route" icon={Truck} />
                <DashboardStatCard title="Supply Stability" value={`${kpis?.supplyStability ?? 100}%`} sub="Delivery success index" icon={Gauge} />
            </div>

            {/* ── Main Dashboard ── */}
            <div className="bg-[#121212] border border-white/[0.05] rounded-[12px] shadow-2xl overflow-hidden glass-morphism">
                <div className="px-6 border-b border-white/[0.05] flex items-center justify-between bg-white/[0.01]">
                    <div className="flex gap-10">
                        {[
                            { id: 'tracking', label: 'Tracking Stream', icon: Activity },
                            { id: 'fleet', label: 'Fleet Telemetry', icon: Gauge },
                            { id: 'ledger', label: 'Supply Ledger', icon: ShoppingBag }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 py-4 border-b-2 transition-all relative group ${activeTab === tab.id ? 'border-[#D4A017] text-[#D4A017]' : 'border-transparent text-[#666] hover:text-[#A0A0A0]'}`}
                            >
                                <tab.icon size={16} className={activeTab === tab.id ? 'text-[#D4A017]' : 'text-[#444] group-hover:text-[#666] transition-colors'} />
                                <span className="text-[13px] font-bold uppercase tracking-wider">{tab.label}</span>
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 px-4 py-2 bg-[#D4A017]/10 border border-[#D4A017]/20 rounded-[8px] text-[11px] font-bold text-[#D4A017] hover:bg-[#D4A017]/20 transition-all"
                    >
                        <Download size={14} /> Export Dataset
                    </button>
                </div>

                <div className="p-6">
                    {/* Controls */}
                    <div className="flex flex-col md:flex-row gap-4 mb-4">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#444] group-focus-within:text-[#D4A017] transition-colors" size={16} />
                            <input
                                type="text"
                                placeholder={`Global search ${activeTab} nodes...`}
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full bg-[#0B0B0B] border border-white/[0.05] rounded-[8px] pl-10 pr-4 py-3 text-[14px] text-white outline-none focus:border-[#D4A017]/30 focus:bg-[#0F0F0F] transition-all"
                            />
                        </div>
                        <select 
                            value={statusFilter} 
                            onChange={e => setStatusFilter(e.target.value)} 
                            className="bg-[#0B0B0B] border border-white/[0.05] rounded-[8px] px-4 py-3 text-[14px] text-[#A0A0A0] outline-none focus:border-[#D4A017]/30"
                        >
                            <option value="all">All Statuses</option>
                            <option value="delivered">Delivered</option>
                            <option value="in_transit">In Transit</option>
                            <option value="processing">Processing</option>
                        </select>
                    </div>

                    <div className="overflow-x-auto">
                        <AnimatePresence mode="wait">
                            <motion.table 
                                key={activeTab}
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                className="w-full text-left"
                            >
                                <thead>
                                    {activeTab === 'tracking' && (
                                        <tr>
                                            <TH label="Tracking ID" col="tracking_id" sortState={sort} onSort={handleSort} />
                                            <TH label="Origin" col="origin" sortState={sort} onSort={handleSort} />
                                            <TH label="Destination" col="destination" sortState={sort} onSort={handleSort} />
                                            <TH label="Weight" col="weight" sortState={sort} onSort={handleSort} />
                                            <TH label="Status" col="status" sortState={sort} onSort={handleSort} />
                                            <TH label="Intelligence" col="intelligence_note" sortState={sort} onSort={handleSort} />
                                        </tr>
                                    )}
                                    {activeTab === 'fleet' && (
                                        <tr>
                                            <TH label="Operator" col="driver_name" sortState={sort} onSort={handleSort} />
                                            <TH label="Vehicle ID" col="vehicle_id" sortState={sort} onSort={handleSort} />
                                            <TH label="Position" col="current_location" sortState={sort} onSort={handleSort} />
                                            <TH label="Speed/TEU" col="weight" sortState={sort} onSort={handleSort} />
                                            <TH label="ETA" col="eta" sortState={sort} onSort={handleSort} />
                                            <TH label="State" col="status" sortState={sort} onSort={handleSort} />
                                        </tr>
                                    )}
                                    {activeTab === 'ledger' && (
                                        <tr>
                                            <TH label="Asset ID" col="order_id" sortState={sort} onSort={handleSort} />
                                            <TH label="Node Path" col="origin" sortState={sort} onSort={handleSort} />
                                            <TH label="Value/Qty" col="weight" sortState={sort} onSort={handleSort} />
                                            <TH label="Risk Profile" col="risk_level" sortState={sort} onSort={handleSort} />
                                            <TH label="Last Sync" col="updated_at" sortState={sort} onSort={handleSort} />
                                            <TH label="Status" col="status" sortState={sort} onSort={handleSort} />
                                        </tr>
                                    )}
                                </thead>
                                <tbody className="divide-y divide-white/[0.02]">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="6" className="py-20 text-center">
                                                <div className="flex flex-col items-center gap-4">
                                                    <div className="w-10 h-10 border-2 border-[#D4A017]/20 border-t-[#D4A017] rounded-full animate-spin" />
                                                    <span className="text-[12px] text-[#444] font-bold uppercase tracking-widest">Querying Global Hub...</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : logisticsRows.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="py-20 text-center text-[#444]">
                                                No logistics data available
                                            </td>
                                        </tr>
                                    ) : (
                                        logisticsRows.map((r, i) => (
                                            <motion.tr 
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                transition={{ delay: i * 0.05 }}
                                                key={r.logistics_id} 
                                                className="group hover:bg-white/[0.02] transition-all cursor-default"
                                            >
                                                {activeTab === 'tracking' && (
                                                    <>
                                                        <td className="px-6 py-4 text-[13px] font-mono text-[#D4A017] font-bold">#{r.tracking_id || 'PENDING'}</td>
                                                        <td className="px-6 py-4 text-[13px] text-[#A0A0A0]">{r.origin || 'N/A'}</td>
                                                        <td className="px-6 py-4 text-[13px] text-[#A0A0A0]">{r.destination || 'N/A'}</td>
                                                        <td className="px-6 py-4 text-[13px] text-white/80">{r.weight || '0.00'} KG</td>
                                                        <td className="px-6 py-4">
                                                            <span className={`px-3 py-1 rounded-[4px] text-[10px] font-bold uppercase tracking-wider border ${
                                                                (r.status || '').toLowerCase() === 'delivered' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 
                                                                (r.status || '').toLowerCase() === 'in_transit' || (r.status || '').toLowerCase() === 'in transit' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 
                                                                'bg-blue-600/10 text-blue-500 border-blue-500/20'
                                                            }`}>{r.status}</span>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-2">
                                                                <div className={`w-1.5 h-1.5 rounded-full ${(r.risk_level || '').toLowerCase() === 'high' ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
                                                                <span className="text-[11px] text-[#666] font-medium">{r.intelligence_note || 'Nominal telemetry path'}</span>
                                                            </div>
                                                        </td>
                                                    </>
                                                )}
                                                {activeTab === 'fleet' && (
                                                    <>
                                                        <td className="px-6 py-4 text-[13px] text-white font-bold">{r.driver_name || 'N/A'}</td>
                                                        <td className="px-6 py-4 text-[13px] font-mono text-[#666]">{r.vehicle_id || 'T-800'}</td>
                                                        <td className="px-6 py-4 text-[13px] text-[#A0A0A0] flex items-center gap-2">
                                                            <MapPin size={12} className="text-[#D4A017]" /> {r.current_location || r.origin || 'Base Hub'}
                                                        </td>
                                                        <td className="px-6 py-4 text-[13px] text-white/80">{r.speed || 0} km/h</td>
                                                        <td className="px-6 py-4 text-[13px] text-[#D4A017] font-mono font-bold tracking-tighter">{r.eta || 'N/A'}</td>
                                                        <td className="px-6 py-4">
                                                            <span className="text-[11px] font-bold text-emerald-500/80">LIVE</span>
                                                        </td>
                                                    </>
                                                )}
                                                {activeTab === 'ledger' && (
                                                    <>
                                                        <td className="px-6 py-4 text-[13px] font-mono text-[#D4A017]">ORD-{r.tracking_id}</td>
                                                        <td className="px-6 py-4 text-[13px] text-[#A0A0A0]">{r.origin || 'Node-Alpha'} → {r.destination}</td>
                                                        <td className="px-6 py-4 text-[13px] text-white font-bold">{r.weight || '1'} Units</td>
                                                        <td className="px-6 py-4">
                                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${(r.risk_level || '').toLowerCase() === 'high' ? 'text-red-500' : 'text-emerald-500'}`}>{r.risk_level}</span>
                                                        </td>
                                                        <td className="px-6 py-4 text-[11px] text-[#444] font-mono">{r.updated_at ? new Date(r.updated_at).toLocaleString() : 'Just Now'}</td>
                                                        <td className="px-6 py-4">
                                                            <span className="text-[11px] font-bold text-white/40">{r.status}</span>
                                                        </td>
                                                    </>
                                                )}
                                            </motion.tr>
                                        ))
                                    )}
                                </tbody>
                            </motion.table>
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                .glass-morphism {
                    background: rgba(18, 18, 18, 0.7);
                    backdrop-filter: blur(10px);
                    -webkit-backdrop-filter: blur(10px);
                }
                @keyframes pulse-custom {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.5; }
                }
            `}} />
        </div>
    );
};

export default LogisticsDataPage;
