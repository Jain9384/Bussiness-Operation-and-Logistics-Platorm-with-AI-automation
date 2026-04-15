import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../../services/employeeService';
import { X, Package, Target, Clock, Calendar, Hash, DollarSign, Activity, ShieldAlert, CheckCircle2, AlertCircle, Search } from 'lucide-react';

export default function AssignmentHistoryModal({ employeeId, employeeName, onClose }) {
    const [assignments, setAssignments] = useState({ orders: [], events: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('orders');

    useEffect(() => {
        if (employeeId) {
            fetchAssignments();
        }
    }, [employeeId]);

    const fetchAssignments = async () => {
        try {
            setLoading(true);
            const response = await employeeAPI.getAssignmentHistory(employeeId);
            setAssignments(response.data.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Error fetching assignment history');
            console.error('Error fetching assignments:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusStyle = (status) => {
        const s = status?.toLowerCase();
        if (['delivered', 'resolved', 'confirmed'].includes(s)) return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
        if (['pending', 'processing', 'investigating'].includes(s)) return 'bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20';
        if (['cancelled', 'failed'].includes(s)) return 'bg-red-500/10 text-red-500 border-red-500/20';
        return 'bg-[#222] text-[#666] border-white/5';
    };

    return (
        <div className="fixed inset-0 bg-[#0B0B0B]/90 backdrop-blur-2xl flex items-center justify-center z-[100] px-6">
            <div className="bg-[#111111] border border-[#222222] rounded-[56px] w-full max-w-5xl h-[85vh] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.8)] flex flex-col relative animate-in zoom-in-95 duration-500">

                {/* Visual Flair */}
                <div className="absolute top-0 right-0 p-24 opacity-[0.02] text-[#3B82F6] pointer-events-none">
                    <Activity size={400} />
                </div>

                {/* Header */}
                <header className="p-12 lg:px-16 border-b border-[#222222] flex items-center justify-between relative z-10 shrink-0">
                    <div className="space-y-1">
                        <div className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em] mb-4 flex items-center gap-3 italic">
                            Personnel Deployment Archive
                        </div>
                        <h2 className="text-[32px] font-black text-white tracking-tighter uppercase leading-none">
                            {employeeName}
                        </h2>
                    </div>
                    <button
                        onClick={() => onClose(false)}
                        className="w-16 h-16 bg-[#0B0B0B] border border-[#222222] rounded-3xl flex items-center justify-center text-[#444] hover:text-white transition-all shadow-xl active:scale-95"
                    >
                        <X size={28} />
                    </button>
                </header>

                {/* Navigation / Tabs */}
                <nav className="px-12 lg:px-16 border-b border-white/5 bg-[#111111]/50 backdrop-blur-md relative z-10 shrink-0 flex gap-12">
                    <button
                        onClick={() => setActiveTab('orders')}
                        className={`h-20 flex items-center gap-4 text-[11px] font-black uppercase tracking-[0.2em] transition-all relative ${activeTab === 'orders' ? 'text-[#3B82F6]' : 'text-[#444] hover:text-[#888]'}`}
                    >
                        <Package size={18} />
                        Strategic Orders ({assignments.orders.length})
                        {activeTab === 'orders' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#3B82F6] rounded-full" />}
                    </button>
                    <button
                        onClick={() => setActiveTab('events')}
                        className={`h-20 flex items-center gap-4 text-[11px] font-black uppercase tracking-[0.2em] transition-all relative ${activeTab === 'events' ? 'text-[#3B82F6]' : 'text-[#444] hover:text-[#888]'}`}
                    >
                        <Target size={18} />
                        Tactical Events ({assignments.events.length})
                        {activeTab === 'events' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#3B82F6] rounded-full" />}
                    </button>
                </nav>

                {/* Main Content Ledger */}
                <main className="flex-1 overflow-y-auto p-12 lg:p-16 custom-scrollbar relative z-10">
                    {loading ? (
                        <div className="h-full flex items-center justify-center">
                            <div className="text-center space-y-4">
                                <div className="w-12 h-12 border-2 border-[#3B82F6]/20 border-t-[#3B82F6] rounded-full animate-spin mx-auto" />
                                <p className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em]">Retrieving Archive Data</p>
                            </div>
                        </div>
                    ) : error ? (
                        <div className="bg-red-500/5 border border-red-500/20 rounded-[32px] p-10 flex flex-col items-center text-center gap-6">
                            <ShieldAlert size={48} className="text-red-500" />
                            <div className="space-y-2">
                                <h3 className="text-white text-[18px] font-black uppercase tracking-tight">Archive Retrieval Failure</h3>
                                <p className="text-[#666] text-[13px] font-medium max-w-md">{error}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {(activeTab === 'orders' ? assignments.orders : assignments.events).length === 0 ? (
                                <div className="h-[400px] flex flex-col items-center justify-center bg-[#0B0B0B] border border-dashed border-[#222222] rounded-[48px] text-center p-12">
                                    <div className="w-20 h-20 rounded-full bg-[#111111] border border-[#222222] flex items-center justify-center text-[#222] mb-6">
                                        <Search size={32} />
                                    </div>
                                    <h4 className="text-white text-[16px] font-black uppercase tracking-widest mb-2">No Records Found</h4>
                                    <p className="text-[#444] text-[12px] font-medium tracking-wide">The deployment archive contains no historical entries for this category.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-10">
                                    {(activeTab === 'orders' ? assignments.orders : assignments.events).map((item, idx) => (
                                        <div key={idx} className="bg-[#0B0B0B] border border-[#222222] rounded-[48px] p-10 hover:border-[#3B82F6]/30 transition-all group shadow-2xl relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-10 opacity-[0.03] text-[#3B82F6] group-hover:scale-110 transition-transform duration-700">
                                                {activeTab === 'orders' ? <Package size={100} /> : <Target size={100} />}
                                            </div>

                                            <div className="flex items-center justify-between mb-10 relative z-10">
                                                <div className="space-y-1">
                                                    <div className="text-[9px] font-black text-[#444] uppercase tracking-widest italic">
                                                        {activeTab === 'orders' ? `ORD-${item.order_number}` : `${item.event_type}`}
                                                    </div>
                                                    <h4 className="text-[18px] font-black text-white tracking-tighter uppercase">
                                                        {activeTab === 'orders' ? `Strategic Delivery` : `Field Operation`}
                                                    </h4>
                                                </div>
                                                <div className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border ${getStatusStyle(item.status)}`}>
                                                    {item.status}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-10 relative z-10">
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-3 text-[9px] font-black text-[#555] uppercase tracking-widest mb-1">
                                                        <Calendar size={12} className="text-[#3B82F6]" /> Deployment Log
                                                    </div>
                                                    <div className="text-[13px] font-black text-white">{formatDate(item.created_at || item.assigned_at)}</div>
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-3 text-[9px] font-black text-[#555] uppercase tracking-widest mb-1">
                                                        {activeTab === 'orders' ? <DollarSign size={12} className="text-[#3B82F6]" /> : <ShieldAlert size={12} className="text-[#3B82F6]" />}
                                                        {activeTab === 'orders' ? 'Resource Value' : 'Severity Tier'}
                                                    </div>
                                                    <div className={`text-[13px] font-black ${activeTab === 'orders' ? 'text-white' : (item.severity === 'CRITICAL' || item.severity === 'HIGH' ? 'text-red-500' : 'text-[#3B82F6]')}`}>
                                                        {activeTab === 'orders' ? `₹${parseFloat(item.total_amount || 0).toLocaleString('en-IN')}` : item.severity || 'STANDARD'}
                                                    </div>
                                                </div>
                                            </div>

                                            {item.location && (
                                                <div className="mt-10 pt-8 border-t border-white/5 flex items-center gap-4 text-[#555] text-[11px] font-bold uppercase tracking-widest relative z-10">
                                                    <CheckCircle2 size={14} className="text-[#3B82F6]" />
                                                    Zone: {item.location}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </main>

                {/* Footer Strip */}
                <footer className="px-12 lg:px-16 py-8 border-t border-[#222222] bg-[#111111] flex items-center justify-between shrink-0 relative z-10">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_currentColor]" />
                            <span className="text-[10px] font-black text-[#444] uppercase tracking-widest">Archive Sync Active</span>
                        </div>
                        <div className="text-[10px] font-black text-[#444] uppercase tracking-widest border-l border-white/5 pl-6">
                            Total Records: {assignments.orders.length + assignments.events.length}
                        </div>
                    </div>
                    <button
                        onClick={() => onClose(false)}
                        className="h-14 px-12 bg-[#222] text-white border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white hover:text-black transition-all shadow-xl active:scale-95"
                    >
                        Close Archive
                    </button>
                </footer>
            </div>
        </div>
    );
}
