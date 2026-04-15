import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    FileText, Activity, Shield, Clock, Search, RefreshCw,
    ChevronLeft, ChevronRight, Download, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5002';

const AuditLogsPage = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({ entity_type: '', action: '', start_date: '', end_date: '' });
    const [searchQuery, setSearchQuery] = useState('');
    const [pagination, setPagination] = useState({ page: 1, limit: 50, total: 0 });
    const [isLive, setIsLive] = useState(true);
    const [stats, setStats] = useState(null);
    const [selectedLog, setSelectedLog] = useState(null); // For JSON Viewer

    const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

    const fetchLogs = async () => {
        try {
            const token = localStorage.getItem('token');
            const params = new URLSearchParams();
            if (filters.entity_type) params.append('domain', filters.entity_type);
            if (searchQuery) params.append('search', searchQuery);
            params.append('limit', pagination.limit);
            params.append('offset', (pagination.page - 1) * pagination.limit);

            const response = await axios.get(`${API_BASE}/audit/logs?${params}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setLogs(response.data?.data || []);
            setPagination(prev => ({ ...prev, total: response.data.count || 0 }));
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const loadStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE}/audit/stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStats(response.data.data);
        } catch (err) { console.error(err); }
    };

    useEffect(() => { fetchLogs(); loadStats(); }, [pagination.page, filters, searchQuery]);

    useEffect(() => {
        const socket = io(SOCKET_URL);
        
        socket.on('audit_update', (update) => {
            if (isLive) {
                // If update is a single event or full list
                const newLogs = Array.isArray(update.data) ? update.data : [update];
                setLogs(prev => {
                    const combined = [...newLogs, ...prev];
                    return combined.slice(0, pagination.limit);
                });
                
                // Refresh stats on new event
                loadStats();
            }
        });

        return () => socket.disconnect();
    }, [isLive, pagination.limit]);

    useEffect(() => {
        if (!isLive) return;
        const interval = setInterval(fetchLogs, 30000); // Slower polling as backup to socket
        return () => clearInterval(interval);
    }, [isLive, pagination.page]);

    const handlePageChange = (p) => setPagination(prev => ({ ...prev, page: p }));

    return (
        <div className="space-y-10 font-['Poppins'] animate-in fade-in duration-700">
            {/* ── Header ── */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/[0.05]">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6]">
                        <Shield size={24} />
                    </div>
                    <div>
                        <h1 className="text-[28px] font-semibold text-white mb-1">Security Archive</h1>
                        <p className="text-[14px] text-[#A0A0A0]">Immutable operational event ledger and telemetry</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className={`flex items-center gap-3 px-4 py-2.5 rounded-full border transition-all ${isLive ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-white/[0.02] border-white/[0.05] text-[#444]'}`}>
                        <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-gray-600'}`} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">{isLive ? 'Live Stream Active' : 'Stream Paused'}</span>
                    </div>
                    <button onClick={() => setIsLive(!isLive)} className="w-11 h-11 flex items-center justify-center bg-[#1A1A1A] border border-white/[0.05] rounded-xl text-[#A0A0A0] hover:text-white transition-all">
                        {isLive ? <X size={18} /> : <RefreshCw size={18} />}
                    </button>
                </div>
            </header>

            {/* ── KPI Grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Temporal Flux', value: stats?.temporal_flux || '0', icon: Clock, sub: 'Last 24 Hours' },
                    { label: 'Event Depth', value: stats?.event_depth || '0', icon: Activity, sub: 'Total Ledger Size' },
                    { label: 'Integrity Score', value: stats?.integrity_score || '100%', icon: Shield, sub: 'Stable' },
                    { label: 'Agent Presence', value: stats?.agent_presence || '0', icon: FileText, sub: 'Active Principals' }
                ].map((kpi, idx) => (
                    <div key={idx} className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] p-4 shadow-xl relative overflow-hidden group">
                        <div className="flex items-center justify-between mb-2">
                            <div className="w-10 h-10 rounded-full bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6] group-hover:bg-[#3B82F6] group-hover:text-black transition-all duration-300">
                                <kpi.icon size={20} />
                            </div>
                            <div className="text-[10px] font-bold text-[#3B82F6] uppercase tracking-widest bg-[#3B82F6]/5 px-2 py-1 rounded-md">{kpi.sub}</div>
                        </div>
                        <div>
                            <div className="text-[11px] text-[#A0A0A0] font-medium mb-0.5 uppercase tracking-widest">{kpi.label}</div>
                            <div className="text-[24px] font-semibold text-white tracking-tight">{kpi.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Registry ── */}
            <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] overflow-hidden shadow-xl">
                <div className="p-6 border-b border-white/[0.05] flex flex-col lg:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-3">
                        <div className="w-1 h-6 bg-[#3B82F6] rounded-full" />
                        <div>
                            <h2 className="text-[16px] font-semibold">Ledger Registry</h2>
                            <p className="text-[11px] text-[#444] font-bold uppercase tracking-widest">Cryptographic Event Stream</p>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-4 w-full lg:w-auto">
                        <div className="relative flex-1 md:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0]" size={16} />
                            <input
                                type="text"
                                placeholder="Search hash, agent, or domain..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-[#0F0F0F] border border-white/[0.05] rounded-[10px] pl-11 pr-4 py-2.5 text-[13px] text-white outline-none focus:border-[#3B82F6]/30 transition-all"
                            />
                        </div>
                        <select
                            value={filters.entity_type}
                            onChange={(e) => setFilters({ ...filters, entity_type: e.target.value })}
                            className="h-11 bg-[#0F0F0F] border border-white/[0.05] rounded-[10px] px-6 text-[12px] font-bold text-[#A0A0A0] uppercase tracking-widest outline-none focus:border-[#3B82F6]/30"
                        >
                            <option value="">All Domains</option>
                            <option value="inventory">Inventory</option>
                            <option value="order">Order</option>
                            <option value="user">User</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-[11px] font-bold text-[#444] uppercase tracking-widest bg-white/[0.01]">
                                <th className="px-8 py-4">Timestamp (UTC)</th>
                                <th className="px-8 py-4">Domain</th>
                                <th className="px-8 py-4">Operation</th>
                                <th className="px-8 py-4">Principal Agent</th>
                                <th className="px-8 py-4">Delta Payload</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.02]">
                            {logs.map((log) => (
                                <tr key={log.audit_id} className="group hover:bg-white/[0.01] transition-all cursor-pointer" onClick={() => setSelectedLog(log)}>
                                    <td className="px-8 py-3">
                                        <div className="text-[13px] font-medium text-white font-mono">{new Date(log.timestamp).toLocaleTimeString()}</div>
                                        <div className="text-[10px] text-[#444] font-bold uppercase tracking-tight">{new Date(log.timestamp).toLocaleDateString()}</div>
                                    </td>
                                    <td className="px-8 py-3">
                                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest border border-white/5 ${
                                            (log.domain || log.entity_type || '').toLowerCase() === 'user' ? 'bg-blue-500/10 text-blue-400' :
                                            (log.domain || log.entity_type || '').toLowerCase() === 'inventory' ? 'bg-blue-600/10 text-blue-500' :
                                            'bg-white/[0.03] text-[#A0A0A0]'
                                        }`}>
                                            {log.domain || log.entity_type}
                                        </span>
                                    </td>
                                    <td className="px-8 py-3">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-1.5 h-1.5 rounded-full ${
                                                (log.operation || log.action || '').toLowerCase() === 'delete' ? 'bg-red-500' : 
                                                (log.operation || log.action || '').toLowerCase() === 'create' ? 'bg-emerald-500' :
                                                'bg-[#3B82F6]'
                                            }`} />
                                            <span className="text-[11px] font-bold text-white uppercase tracking-wider">{log.operation || log.action}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-3">
                                        <div className="text-[13px] font-medium text-white">{log.principal_agent || log.user_email || 'SYSTEM'}</div>
                                        <div className="text-[10px] text-[#444] font-bold uppercase tracking-widest">{log.user_role || 'AUTOMATED'}</div>
                                    </td>
                                    <td className="px-8 py-3 max-w-xs">
                                        <div className="text-[12px] text-[#A0A0A0] truncate group-hover:text-white transition-colors">
                                            {typeof (log.payload || log.metadata) === 'string' 
                                                ? (log.payload || log.metadata) 
                                                : (log.payload?.reason || log.metadata?.reason || 'Event Context Payload')}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="p-6 border-t border-white/[0.05] flex items-center justify-between">
                    <div className="text-[11px] font-bold text-[#444] uppercase tracking-widest">
                        Reflecting <span className="text-white">{logs.length}</span> of <span className="text-white">{pagination.total}</span> Events
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => handlePageChange(pagination.page - 1)} disabled={pagination.page === 1} className="w-10 h-10 flex items-center justify-center bg-[#0F0F0F] border border-white/[0.05] rounded-lg text-[#A0A0A0] hover:text-white disabled:opacity-20 transition-all"><ChevronLeft size={18} /></button>
                        <div className="px-4 py-2 bg-[#0F0F0F] border border-white/[0.05] rounded-lg text-[11px] font-bold text-white uppercase tracking-widest">Page {pagination.page}</div>
                        <button onClick={() => handlePageChange(pagination.page + 1)} disabled={pagination.page >= Math.ceil(pagination.total / pagination.limit)} className="w-10 h-10 flex items-center justify-center bg-[#0F0F0F] border border-white/[0.05] rounded-lg text-[#A0A0A0] hover:text-white disabled:opacity-20 transition-all"><ChevronRight size={18} /></button>
                    </div>
                </div>
            </div>

            {/* ── JSON Viewer Modal ── */}
            <AnimatePresence>
                {selectedLog && (
                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
                        onClick={() => setSelectedLog(null)}
                    >
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="w-full max-w-2xl bg-[#1A1A1A] border border-white/[0.1] rounded-[24px] overflow-hidden shadow-2xl"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="p-6 border-b border-white/[0.05] flex items-center justify-between bg-white/[0.02]">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6]">
                                        <FileText size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-white">Event Payload Detail</h3>
                                        <p className="text-[11px] text-[#444] uppercase tracking-widest">ID: {selectedLog.audit_id}</p>
                                    </div>
                                </div>
                                <button onClick={() => setSelectedLog(null)} className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/5 text-[#A0A0A0] hover:text-white">
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
                                <pre className="text-[13px] leading-relaxed text-[#A0A0A0] font-mono bg-black/40 p-6 rounded-xl border border-white/[0.05]">
                                    {JSON.stringify(selectedLog.payload || selectedLog.metadata || {}, null, 4)}
                                </pre>
                            </div>
                            <div className="p-6 border-t border-white/[0.05] flex justify-end bg-white/[0.01]">
                                <button onClick={() => setSelectedLog(null)} className="px-6 py-2.5 bg-[#3B82F6] text-black text-[12px] font-bold uppercase tracking-widest rounded-xl hover:bg-[#B8962D] transition-all">Close Entry</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AuditLogsPage;
