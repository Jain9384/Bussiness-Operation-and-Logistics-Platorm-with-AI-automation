import React, { useState, useEffect } from 'react';
import {
    Package, Clock, DollarSign, TrendingUp, AlertCircle,
    FileText, Zap, Building2, ChevronRight, MoreHorizontal,
    ArrowUpRight, ArrowDownRight, Activity, Calendar,
    CheckCircle2, XCircle, Clock4, CreditCard, ShoppingBag
} from 'lucide-react';
import { aiInsightsAPI } from '../../services/enhancedDashboardService';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function VendorDashboard() {
    const [purchaseOrders, setPurchaseOrders] = useState([
        { id: 'PO-001', items: 'Electronics', amount: 45000, deadline: '2026-02-05', status: 'new' },
        { id: 'PO-002', items: 'Components', amount: 23000, deadline: '2026-02-02', status: 'accepted' },
        { id: 'PO-003', items: 'Hardware', amount: 67000, deadline: '2026-01-31', status: 'completed' }
    ]);

    const [inventoryRequests, setInventoryRequests] = useState([
        { id: 'IR-101', product: 'Cables', quantity: 500, deadline: '2026-02-03', priority: 'high' },
        { id: 'IR-102', product: 'Sensors', quantity: 200, deadline: '2026-02-10', priority: 'medium' }
    ]);

    const [payments, setPayments] = useState([
        { id: 'INV-2401', amount: 45000, status: 'pending', dueDate: '2026-02-15' },
        { id: 'INV-2402', amount: 67000, status: 'settled', paidDate: '2026-01-25' }
    ]);

    const [demandForecast, setDemandForecast] = useState(null);

    useEffect(() => {
        fetchDemandForecast();
    }, []);

    const fetchDemandForecast = async () => {
        try {
            const response = await aiInsightsAPI.getDemandForecast(7);
            if (response.success) {
                setDemandForecast(response.data);
            }
        } catch (error) {
            console.error('Error fetching forecast:', error);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'new': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
            case 'accepted': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            case 'completed': return 'bg-[#333]/30 text-[#666] border-[#333]/50';
            case 'pending': return 'bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20';
            case 'settled': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            default: return 'bg-[#333]/30 text-[#555] border-[#333]/50';
        }
    };

    const KPI_CARDS = [
        { label: 'Active Obligations', val: purchaseOrders.filter(po => po.status !== 'completed').length, trend: '+2 this epoch', icon: ShoppingBag, color: '#3B82F6' },
        { label: 'Pending Requests', val: inventoryRequests.length, trend: 'Action required', icon: Clock4, color: '#60A5FA' },
        { label: 'Pending Settlement', val: `₹${(payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0)).toLocaleString()}`, trend: 'Due 30d', icon: CreditCard, color: '#10B981' },
        { label: 'Cumulative Yield', val: '₹1.35L', trend: '+12% month', icon: TrendingUp, color: '#3B82F6' }
    ];

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-20">
            <div className="max-w-[1600px] mx-auto px-10 pt-16">

                {/* ── Enterprise Header ── */}
                <header className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 flex items-center justify-center shadow-xl">
                                <Building2 size={24} className="text-[#3B82F6]" />
                            </div>
                            <div className="h-px w-12 bg-[#222222]" />
                            <span className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em]">Supply Chain Collaboration</span>
                        </div>
                        <h1 className="text-[42px] font-black text-white leading-tight tracking-tighter">Vendor Command</h1>
                        <p className="text-[14px] font-medium text-[#666] max-w-xl leading-relaxed italic">Managing high-velocity procurement cycles, inventory injections, and financial settlements.</p>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="bg-[#111111] border border-[#222222] rounded-2xl p-4 pr-10 flex items-center gap-6 shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-2 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Activity size={40} className="text-[#3B82F6]" />
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                <Activity size={18} />
                            </div>
                            <div>
                                <div className="text-[9px] font-black text-[#444] uppercase tracking-widest leading-none mb-1 text-right">Synchronization</div>
                                <div className="text-[13px] font-black text-white tracking-widest uppercase">Real-time Verified</div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* ── KPI Grid ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                    {KPI_CARDS.map((stat, i) => (
                        <div key={i} className="bg-[#111111] border border-[#222222] rounded-[32px] p-8 relative overflow-hidden group hover:border-[#3B82F6]/40 transition-all shadow-2xl">
                            <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform duration-700">
                                <stat.icon size={140} style={{ color: stat.color }} />
                            </div>
                            <div className="flex items-start justify-between mb-8 relative z-10">
                                <div className="w-12 h-12 rounded-2xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center shadow-inner">
                                    <stat.icon size={24} style={{ color: stat.color }} />
                                </div>
                                <div className="text-[10px] font-black text-[#444] uppercase tracking-[0.2em]">{stat.trend}</div>
                            </div>
                            <div className="relative z-10">
                                <div className="text-[11px] font-black text-[#444] uppercase tracking-[0.3em] mb-2">{stat.label}</div>
                                <div className="text-[34px] font-black text-white tracking-tighter group-hover:text-[#3B82F6] transition-colors">{stat.val}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Main Operations Grid ── */}
                <div className="grid grid-cols-12 gap-10">

                    {/* Purchase Orders Table */}
                    <div className="col-span-12 lg:col-span-8 bg-[#111111] border border-[#222222] rounded-[40px] p-10 shadow-2xl scroll-mt-20">
                        <div className="flex items-center justify-between mb-12">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                    <FileText size={20} />
                                </div>
                                <h3 className="text-[13px] font-black text-white uppercase tracking-[0.3em]">Purchase Obligations</h3>
                            </div>
                            <button className="text-[11px] font-black text-[#3B82F6] uppercase tracking-widest hover:underline">View Ledger</button>
                        </div>

                        <div className="space-y-4">
                            {purchaseOrders.map((po) => (
                                <div key={po.id} className="group p-6 bg-[#0B0B0B] border border-[#222222] rounded-[28px] hover:border-[#3B82F6]/30 hover:bg-[#3B82F6]/[0.02] transition-all relative overflow-hidden shadow-inner">
                                    <div className="flex items-center justify-between mb-6 relative z-10">
                                        <div className="flex items-center gap-4">
                                            <span className="text-[16px] font-black text-white tracking-tight">{po.id}</span>
                                            <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${getStatusColor(po.status)} transition-colors`}>
                                                {po.status}
                                            </span>
                                        </div>
                                        <div className="text-[24px] font-black text-white tracking-tighter group-hover:text-[#3B82F6] transition-colors">₹{po.amount.toLocaleString()}</div>
                                    </div>

                                    <div className="flex items-center justify-between relative z-10">
                                        <div className="flex gap-10">
                                            <div className="space-y-0.5">
                                                <div className="text-[9px] font-black text-[#444] uppercase tracking-widest">Asset Category</div>
                                                <div className="text-[13px] font-bold text-[#A0A0A0]">{po.items}</div>
                                            </div>
                                            <div className="space-y-0.5">
                                                <div className="text-[9px] font-black text-[#444] uppercase tracking-widest">Temporal Deadline</div>
                                                <div className="text-[13px] font-bold text-[#A0A0A0]">{po.deadline}</div>
                                            </div>
                                        </div>

                                        {po.status === 'new' && (
                                            <div className="flex gap-3">
                                                <button className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl hover:bg-emerald-500 hover:text-[#0B0B0B] transition-all shadow-xl">
                                                    <CheckCircle2 size={18} />
                                                </button>
                                                <button className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl hover:bg-red-500 hover:text-[#0B0B0B] transition-all shadow-xl">
                                                    <XCircle size={18} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Inventory Requests & Signals */}
                    <div className="col-span-12 lg:col-span-4 space-y-10">

                        {/* Requests */}
                        <div className="bg-[#111111] border border-[#222222] rounded-[40px] p-10 shadow-2xl">
                            <div className="flex items-center gap-4 mb-10">
                                <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                    <AlertCircle size={20} />
                                </div>
                                <h3 className="text-[13px] font-black text-white uppercase tracking-[0.3em]">Stock Signals</h3>
                            </div>

                            <div className="space-y-4">
                                {inventoryRequests.map((req) => (
                                    <div key={req.id} className="p-5 bg-[#0B0B0B] border border-[#222222] rounded-[24px] hover:border-[#3B82F6]/20 transition-all group">
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-[12px] font-black text-white tracking-tight group-hover:text-[#3B82F6] transition-colors">{req.id}</span>
                                            <span className={`px-3 py-1 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg text-[9px] font-black uppercase tracking-widest ${req.priority === 'high' ? 'opacity-100' : 'opacity-40'}`}>
                                                {req.priority}
                                            </span>
                                        </div>
                                        <p className="text-[14px] font-bold text-[#A0A0A0] mb-4">{req.product}</p>
                                        <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-widest text-[#444]">
                                            <span>Qty <span className="text-white ml-2">{req.quantity}</span></span>
                                            <span className="text-blue-500/60">{req.deadline}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Payments Status */}
                        <div className="bg-[#111111] border border-[#222222] rounded-[40px] p-10 shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-5">
                                <CreditCard size={100} className="text-[#3B82F6]" />
                            </div>
                            <div className="flex items-center gap-4 mb-10 relative z-10">
                                <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                    <DollarSign size={20} />
                                </div>
                                <h3 className="text-[13px] font-black text-white uppercase tracking-[0.3em]">Financial Clearing</h3>
                            </div>

                            <div className="space-y-4 relative z-10">
                                {payments.map((payment) => (
                                    <div key={payment.id} className="p-5 bg-[#0B0B0B] border border-[#222222] rounded-[24px] group">
                                        <div className="flex items-center justify-between mb-4">
                                            <span className="text-[11px] font-black text-[#444] tracking-tight group-hover:text-[#3B82F6] transition-colors">{payment.id}</span>
                                            <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${getStatusColor(payment.status)}`}>
                                                {payment.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <p className="text-[20px] font-black text-white tracking-tighter">₹{payment.amount.toLocaleString()}</p>
                                            <p className="text-[10px] font-black text-[#333] uppercase tracking-widest italic">
                                                {payment.status === 'pending' ? payment.dueDate : 'Settled'}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Full Width Demand Forecast */}
                    {demandForecast && (
                        <div className="col-span-12 bg-[#111111] border border-[#222222] rounded-[48px] p-12 shadow-2xl relative overflow-hidden group">
                            <div className="flex flex-col md:flex-row md:items-center justify-between mb-16 gap-8">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                        <Zap size={28} />
                                    </div>
                                    <div>
                                        <h3 className="text-[13px] font-black text-white uppercase tracking-[0.3em]">Neural Demand Projection</h3>
                                        <p className="text-[11px] font-black text-[#444] uppercase tracking-widest mt-1">7-Day Transactional Forecast</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-5 bg-[#3B82F6]/5 border border-[#3B82F6]/10 rounded-2xl group/note">
                                    <TrendingUp size={18} className="text-[#3B82F6]" />
                                    <p className="text-[12px] font-medium text-[#666] leading-relaxed italic group-hover/note:text-[#888] transition-colors">
                                        Expected increase of <span className="font-bold text-[#3B82F6]">{demandForecast.insights?.trend === 'increasing' ? '15%' : '5%'}</span> in velocity.
                                    </p>
                                </div>
                            </div>

                            <div className="bg-[#0B0B0B]/50 rounded-[40px] p-8 shadow-inner relative h-[350px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={demandForecast.forecast?.slice(0, 7) || []}>
                                        <defs>
                                            <linearGradient id="vendorForecast" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#222" opacity={0.3} vertical={false} />
                                        <XAxis dataKey="date" tick={{ fill: '#333', fontSize: 10, fontWeight: 900 }} stroke="#222" axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fill: '#333', fontSize: 10, fontWeight: 900 }} stroke="#222" axisLine={false} tickLine={false} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: '#111',
                                                border: '1px solid #222',
                                                borderRadius: '16px',
                                                color: '#FFFFFF',
                                                fontSize: '11px',
                                                fontWeight: 900,
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.1em'
                                            }}
                                            itemStyle={{ color: '#3B82F6' }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="predictedOrders"
                                            stroke="#3B82F6"
                                            strokeWidth={3}
                                            fillOpacity={1}
                                            fill="url(#vendorForecast)"
                                            animationDuration={3000}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #222; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3B82F6; }
            `}</style>
        </div>
    );
}
