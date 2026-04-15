import React, { useState, useEffect, useCallback } from 'react';
import { employeeAPI } from '../../services/employeeService';
import {
    Search, X, User, Phone, Building2, Star, Truck,
    CheckCircle2, Clock, AlertCircle, Loader2, Filter, ChevronRight, Activity, ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DriverAssignmentModal({ orderId, currentDriverId, onAssign, onClose }) {
    const [drivers, setDrivers] = useState([]);
    const [search, setSearch] = useState('');
    const [availableOnly, setAvailableOnly] = useState(false);
    const [loading, setLoading] = useState(true);
    const [assigning, setAssigning] = useState(null);

    const fetchDrivers = useCallback(async () => {
        try {
            setLoading(true);
            const res = await employeeAPI.getAvailableDrivers(search, availableOnly);
            setDrivers(res.data?.data || []);
        } catch (err) {
            console.error('Error fetching drivers:', err);
        } finally {
            setLoading(false);
        }
    }, [search, availableOnly]);

    useEffect(() => {
        const debounce = setTimeout(fetchDrivers, 300);
        return () => clearTimeout(debounce);
    }, [fetchDrivers]);

    const handleAssign = async (driver) => {
        setAssigning(driver.employee_id);
        try {
            await onAssign(driver.employee_id);
            setAssigning(null);
        } catch {
            setAssigning(null);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'available': return '#10B981';
            case 'busy': return '#3B82F6';
            case 'offline': return '#EF4444';
            default: return '#10B981';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'available': return <CheckCircle2 size={12} />;
            case 'busy': return <Clock size={12} />;
            case 'offline': return <AlertCircle size={12} />;
            default: return <CheckCircle2 size={12} />;
        }
    };

    return (
        <div className="fixed inset-0 z-[250] flex items-center justify-center bg-[#0B0B0B]/90 backdrop-blur-2xl p-6 animate-in fade-in duration-300" onClick={onClose}>
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-[#111111] w-full max-w-4xl h-full max-h-[85vh] rounded-[48px] border border-white/5 shadow-[0_0_100px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden relative group"
                onClick={e => e.stopPropagation()}
            >
                {/* Background Accent */}
                <div className="absolute top-0 right-0 p-16 opacity-[0.02] text-[#3B82F6] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                    <Truck size={300} />
                </div>

                {/* Header Section */}
                <div className="px-12 py-10 border-b border-white/5 bg-[#0B0B0B]/30 flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-8">
                        <div className="w-16 h-16 rounded-3xl bg-[#3B82F6]/10 border border-[#3B82F6]/20 flex items-center justify-center text-[#3B82F6] shadow-2xl">
                            <Truck size={32} />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-[28px] font-black text-white uppercase tracking-tighter leading-none">
                                {currentDriverId ? 'Shift' : 'Allocate'} <span className="text-[#3B82F6]">Operator</span>
                            </h3>
                            <div className="flex items-center gap-3">
                                <Activity size={12} className="text-[#444]" />
                                <p className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em] italic font-mono lowercase opacity-50">Global Operator Matrix Registry</p>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="w-14 h-14 rounded-2xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#444] hover:text-white transition-all">
                        <X size={24} />
                    </button>
                </div>

                {/* Search & Intelligence Controls */}
                <div className="px-12 py-8 bg-[#0B0B0B]/20 flex flex-col md:flex-row gap-6 border-b border-white/5 relative z-10">
                    <div className="flex-1 relative group/search">
                        <Search size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-[#333] group-focus-within/search:text-[#3B82F6] transition-colors" />
                        <input
                            type="text"
                            placeholder="SEARCH BY IDENTIFIER, SECTOR OR PROTOCOL..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full h-16 bg-[#0B0B0B] border border-[#222] rounded-[24px] pl-16 pr-8 text-[11px] text-white font-black uppercase tracking-widest focus:border-[#3B82F6]/40 outline-none transition-all placeholder:text-[#222]"
                            autoFocus
                        />
                    </div>
                    <button
                        onClick={() => setAvailableOnly(!availableOnly)}
                        className={`px-8 h-16 rounded-[24px] flex items-center gap-4 text-[10px] font-black uppercase tracking-widest transition-all shadow-xl ${availableOnly
                                ? 'bg-[#3B82F6] text-[#0B0B0B] shadow-[0_10px_30px_rgba(59,130,246,0.3)]'
                                : 'bg-[#111111] border border-[#222] text-[#444] hover:text-white'
                            }`}
                    >
                        <Filter size={18} />
                        {availableOnly ? 'Active Operators Only' : 'Universal Scan'}
                    </button>
                </div>

                {/* Driver Grid/List */}
                <div className="flex-1 overflow-y-auto p-12 custom-scrollbar relative z-10">
                    {loading ? (
                        <div className="h-full flex flex-col items-center justify-center gap-6">
                            <Loader2 size={48} className="text-[#3B82F6] animate-spin" />
                            <span className="text-[11px] font-black text-[#444] uppercase tracking-[0.4em] animate-pulse">Scanning Grid Nodes...</span>
                        </div>
                    ) : drivers.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center gap-8 border-2 border-dashed border-white/5 rounded-[48px] text-[#222]">
                            <User size={64} />
                            <div className="text-center space-y-2">
                                <span className="text-[12px] font-black uppercase tracking-[0.4em]">Zero Results Identified</span>
                                <p className="text-[9px] font-black uppercase tracking-widest opacity-50">Adjust search parameters or universal scan</p>
                            </div>
                            {availableOnly && (
                                <button className="px-8 py-3 bg-[#111111] border border-[#222] text-[#3B82F6] text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-[#3B82F6] hover:text-[#0B0B0B] transition-all" onClick={() => setAvailableOnly(false)}>
                                    Bypass Availability Filter
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <AnimatePresence>
                                {drivers.map((driver, idx) => {
                                    const isCurrentDriver = driver.employee_id === currentDriverId;
                                    const statusColor = getStatusColor(driver.availability_status);

                                    return (
                                        <motion.div
                                            key={driver.employee_id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.05 }}
                                            onClick={() => !isCurrentDriver && !assigning && handleAssign(driver)}
                                            className={`p-8 rounded-[40px] border transition-all duration-500 flex flex-col gap-8 shadow-2xl relative group/item overflow-hidden ${isCurrentDriver
                                                    ? 'bg-[#151515] border-[#3B82F6]/40 shadow-[0_0_30px_rgba(59,130,246,0.1)]'
                                                    : 'bg-[#111111] border-[#222] hover:border-[#3B82F6]/30 cursor-pointer hover:bg-[#151515]'
                                                } ${assigning === driver.employee_id ? 'opacity-50 grayscale' : ''}`}
                                        >
                                            {/* Item Background Decor */}
                                            <div className="absolute top-0 right-0 p-8 opacity-[0.01] text-white pointer-events-none group-hover/item:scale-125 transition-transform duration-1000">
                                                <ShieldCheck size={100} />
                                            </div>

                                            <div className="flex items-center justify-between relative z-10">
                                                <div className="flex items-center gap-6">
                                                    <div className="w-16 h-16 rounded-[24px] bg-[#0B0B0B] border-2 flex items-center justify-center text-[20px] font-black text-[#3B82F6] shadow-inner transition-all group-hover/item:shadow-[0_0_20px_rgba(59,130,246,0.15)]" style={{ borderColor: `${statusColor}30` }}>
                                                        {driver.first_name?.[0]}{driver.last_name?.[0]}
                                                        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-4 border-[#111111] shadow-xl" style={{ backgroundColor: statusColor }} />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <div className="text-[18px] font-black text-white tracking-tighter uppercase leading-none truncate max-w-[140px]">
                                                            {driver.first_name} {driver.last_name}
                                                        </div>
                                                        <div className="text-[9px] font-black text-[#444] uppercase tracking-widest">{driver.phone || 'NO LINK'}</div>
                                                    </div>
                                                </div>

                                                {isCurrentDriver && (
                                                    <div className="px-4 py-1.5 bg-[#3B82F6]/20 border border-[#3B82F6]/30 rounded-full text-[9px] font-black text-[#3B82F6] uppercase tracking-widest animate-pulse">
                                                        Target Allocated
                                                    </div>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-2 gap-4 relative z-10">
                                                <div className="bg-[#0B0B0B]/50 p-4 rounded-2xl border border-white/5 space-y-1">
                                                    <div className="text-[9px] font-black text-[#444] uppercase tracking-widest">Performance</div>
                                                    <div className="flex items-center gap-2">
                                                        <Star size={12} className="text-[#3B82F6]" />
                                                        <span className="text-[14px] font-black text-white font-mono">{Number(driver.performance_score || 0).toFixed(1)}</span>
                                                    </div>
                                                </div>
                                                <div className="bg-[#0B0B0B]/50 p-4 rounded-2xl border border-white/5 space-y-1">
                                                    <div className="text-[9px] font-black text-[#444] uppercase tracking-widest">Active Loads</div>
                                                    <div className="flex items-center gap-2">
                                                        <Activity size={12} className="text-[#3B82F6]" />
                                                        <span className="text-[14px] font-black text-white font-mono truncate">{driver.active_orders || 0} SECTOR</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between pt-6 border-t border-white/5 relative z-10">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusColor }} />
                                                    <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: statusColor }}>{driver.availability_status || 'available'}</span>
                                                </div>

                                                <div className="flex items-center gap-3 text-[#333] group-hover/item:text-[#3B82F6] transition-all">
                                                    {assigning === driver.employee_id ? (
                                                        <Loader2 size={16} className="animate-spin" />
                                                    ) : isCurrentDriver ? (
                                                        <CheckCircle2 size={18} />
                                                    ) : (
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-[10px] font-black uppercase tracking-widest opacity-0 group-hover/item:opacity-100 transition-all translate-x-2 group-hover/item:translate-x-0">Allocate</span>
                                                            <ChevronRight size={18} />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </div>
                    )}
                </div>

                {/* Footer Status Bar */}
                <div className="px-12 py-8 bg-[#090909] text-[11px] font-mono text-gray-400 flex flex-col md:flex-row items-center justify-between gap-6 uppercase tracking-[0.3em] border-t border-white/5 relative z-10 w-full">
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981] animate-pulse" />
                            <span className="text-[9px] font-black text-[#555] uppercase tracking-[0.3em]">Matrix Stable</span>
                        </div>
                        <span className="text-[9px] font-black text-[#444] uppercase tracking-[0.3em] font-mono">{drivers.length} OPERATORS IDENTIFIED</span>
                    </div>

                    <button onClick={onClose} className="px-10 h-14 rounded-2xl border border-[#222] text-[#444] font-black text-[10px] uppercase tracking-widest hover:text-white transition-all shadow-2xl">
                        Abandon Selection
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
