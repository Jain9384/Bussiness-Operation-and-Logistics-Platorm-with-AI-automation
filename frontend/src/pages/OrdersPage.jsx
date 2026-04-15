import React, { useState, useEffect, useRef } from 'react';
import useModuleTracking from '../hooks/useModuleTracking';
import io from 'socket.io-client';
import { toast } from 'react-hot-toast';
import { orderService } from '../services/orderService';
import { format } from 'date-fns';
import {
    Package, Clock, AlertTriangle, Truck, Plus, Search, Eye, Edit, Trash2,
    MoreHorizontal, ChevronRight, Activity, ShieldAlert, Target, ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CreateOrderModal from '../components/Orders/CreateOrderModal';
import OrderDetailsModal from '../components/Orders/OrderDetailsModal';

const DashboardStatCard = ({ title, value, change, isPositive, icon: Icon }) => (
    <motion.div
        whileHover={{ translateY: -4 }}
        className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] p-4 shadow-xl relative overflow-hidden group"
    >
        <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-full bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6] group-hover:bg-[#3B82F6] group-hover:text-black transition-all duration-300">
                <Icon size={20} />
            </div>
            <div className={`flex items-center gap-1 text-[12px] font-semibold ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
                {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {change}
            </div>
        </div>
        <div>
            <div className="text-[11px] text-[#A0A0A0] font-medium mb-0.5">{title}</div>
            <div className="text-[24px] font-semibold text-white tracking-tight">{value}</div>
        </div>
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#3B82F6]/20 to-transparent" />
    </motion.div>
);

const TrendingUp = ({ size }) => <Activity size={size} />;
const TrendingDown = ({ size }) => <Activity size={size} />;

export default function OrdersPage() {
    useModuleTracking('Orders');
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState({ total: 0, processing: 0, high_risk: 0, on_hold: 0, delivered: 0 });
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('all');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [newOrderIds, setNewOrderIds] = useState(new Set());
    const socketRef = useRef(null);

    const fetchData = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const [ordersRes, statsRes] = await Promise.all([
                orderService.getOrders({ status: activeTab !== 'all' ? activeTab : '' }),
                orderService.getOrderStats()
            ]);
            setOrders(ordersRes.data || []);
            setStats(statsRes.data || stats);
        } catch (error) {
            console.error('Error fetching order data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5002', {
            transports: ['websocket'],
            upgrade: false
        });
        socketRef.current = socket;

        socket.on('order_created', (newOrder) => {
            console.log('[Socket] New order received:', newOrder);
            // Use 'id' for deduplication as it's the primary key
            setOrders(prev => [newOrder, ...prev.filter(o => (o.id || o.order_id) !== (newOrder.id || newOrder.order_id))]);
            setNewOrderIds(prev => new Set(prev).add(newOrder.id || newOrder.order_id));

            setTimeout(() => setNewOrderIds(prev => {
                const next = new Set(prev);
                next.delete(newOrder.id || newOrder.order_id);
                return next;
            }), 5000);

            orderService.getOrderStats().then(res => setStats(res.data || stats));
        });

        socket.on('order_updated', ({ order_id, status }) => {
            setOrders(prev => prev.map(o => (o.order_id === order_id || o.id === order_id) ? { ...o, status } : o));
            orderService.getOrderStats().then(res => setStats(res.data || stats));
        });

        // Also listen for the explicit status-update event
        socket.on('order_status_updated', ({ id, order_id, status }) => {
            const targetId = id || order_id;
            setOrders(prev => prev.map(o =>
                (o.order_id === targetId || o.id === targetId) ? { ...o, status } : o
            ));
            orderService.getOrderStats().then(res => setStats(res.data || stats));
        });

        socket.on('order_deleted', ({ id, order_id }) => {
            const targetId = id || order_id;
            setOrders(prev => prev.filter(o => (o.id || o.order_id) !== targetId));
            orderService.getOrderStats().then(res => setStats(res.data || stats));
        });

        // Add real-time listeners for AI Risk Intelligence so stat cards update instantly
        const refreshStats = () => orderService.getOrderStats().then(res => setStats(res.data || stats));
        socket.on('order_risk_update', refreshStats);
        socket.on('inventory_risk', refreshStats);
        socket.on('risk_updated', refreshStats);

        return () => socket.disconnect();
    }, []);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchData();
    };

    const handleView = (id) => {
        console.log('DEBUG: Viewing order:', id);
        setSelectedOrderId(id);
    };

    const handleDeleteOrder = async (orderId) => {
        if (!window.confirm('Are you sure you want to permanently delete this order? This cannot be undone.')) return;
        const id = orderId;
        // Optimistically remove from UI immediately
        setOrders(prev => prev.filter(o => String(o.id || o.order_id) !== String(id)));
        try {
            await orderService.deleteOrder(id);
            toast.success('Order deleted successfully');
            // Refresh stats
            orderService.getOrderStats().then(res => setStats(res.data || stats));
        } catch (error) {
            // Revert optimistic removal if delete failed
            toast.error('Failed to delete order. Please try again.');
            fetchData(true);
        }
    };

    const filteredOrders = orders.filter(o => {
        const num = String(o.order_number || '').toLowerCase();
        const customerName = (o.customer_name || (o.customer ? `${o.customer.first_name || ''} ${o.customer.last_name || ''}` : '')).toLowerCase();
        const search = searchTerm.toLowerCase();
        return num.includes(search) || customerName.includes(search);
    });

    const getStatusStyles = (status) => {
        const s = (status || '').toLowerCase();
        if (s === 'delivered') return 'bg-emerald-500/5 text-emerald-500 border-emerald-500/10';
        if (s === 'cancelled') return 'bg-red-500/5 text-red-500 border-red-500/10';
        if (s === 'shipped') return 'bg-blue-500/5 text-blue-500 border-blue-500/10';
        if (s === 'processing') return 'bg-purple-500/5 text-purple-500 border-purple-500/10';
        return 'bg-[#3B82F6]/5 text-[#3B82F6] border-[#3B82F6]/10';
    };

    return (
        <div className="font-['Poppins']">
            {selectedOrderId ? (
                <div className="animate-in fade-in duration-300">
                    <OrderDetailsModal orderId={selectedOrderId} onClose={() => setSelectedOrderId(null)} onUpdate={() => fetchData(true)} />
                </div>
            ) : (
                <div className="space-y-10">
                    {/* ── Header Section ── */}
                    <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/[0.05]">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6]">
                                <Activity size={24} />
                            </div>
                            <div>
                                <h1 className="text-[28px] font-semibold text-white mb-1">Order Pipeline</h1>
                                <p className="text-[14px] text-[#A0A0A0]">Real-time autonomous fulfillment stream</p>
                            </div>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setShowCreateModal(true)}
                            className="bg-[#3B82F6] text-black px-6 py-3 rounded-[12px] font-semibold text-[14px] flex items-center gap-2 shadow-lg shadow-[#3B82F6]/10"
                        >
                            <Plus size={18} />
                            Initiate Order
                        </motion.button>
                    </header>

                    {/* ── Stat Cards ── */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <DashboardStatCard title="Total Volume" value={stats.total} change="+12%" isPositive={true} icon={ShoppingBag} />
                        <DashboardStatCard title="In Processing" value={stats.processing} change="+5%" isPositive={true} icon={Clock} />
                        <DashboardStatCard title="High Risk" value={stats.high_risk} change="-2%" isPositive={false} icon={ShieldAlert} />
                        <DashboardStatCard title="Delivered" value={stats.delivered} change="+8%" isPositive={true} icon={Truck} />
                    </div>

                    {/* ── Workspace Grid ── */}
                    <div className="grid grid-cols-12 gap-8">
                        {/* Filters */}
                        <div className="col-span-12 lg:col-span-3 space-y-6">
                            <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] p-6 shadow-xl space-y-6">
                                <div className="space-y-3">
                                    <label className="text-[12px] text-[#A0A0A0] font-medium ml-1">Search Protocol</label>
                                    <div className="relative">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0]" size={16} />
                                        <input
                                            type="text"
                                            placeholder="Enter identifier..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full bg-[#0F0F0F] border border-white/[0.05] rounded-[10px] pl-10 pr-4 py-2 text-[13px] text-white outline-none focus:border-[#3B82F6]/30 transition-all font-medium"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[12px] text-[#A0A0A0] font-medium ml-1">Category Filters</label>
                                    <div className="flex flex-col gap-2">
                                        {[
                                            { id: 'all', label: 'Full Spectrum' },
                                            { id: 'confirmed', label: 'confirmed' },
                                            { id: 'processing', label: 'processing' },
                                            { id: 'shipped', label: 'shipped' },
                                            { id: 'delivered', label: 'Completed' },
                                            { id: 'cancelled', label: 'Cancelled' }
                                        ].map(tab => (
                                            <button
                                                key={tab.id}
                                                onClick={() => setActiveTab(tab.id)}
                                                className={`px-4 py-3 rounded-[12px] text-[13px] font-medium text-left transition-all ${activeTab === tab.id ? 'bg-[#3B82F6] text-black shadow-lg shadow-[#3B82F6]/10' : 'bg-[#0F0F0F] border border-white/[0.05] text-[#A0A0A0] hover:text-white'}`}
                                            >
                                                {tab.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Registry Table */}
                        <div className="col-span-12 lg:col-span-9">
                            <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] overflow-hidden shadow-xl">
                                <div className="p-6 border-b border-white/[0.05] flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-1 h-6 bg-[#3B82F6] rounded-full" />
                                        <h2 className="text-[16px] font-semibold">Active Pipeline Registry</h2>
                                    </div>
                                    <span className="text-[12px] text-[#A0A0A0]">{filteredOrders.length} active threads</span>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="text-[12px] font-medium text-[#A0A0A0] bg-white/[0.02]">
                                                <th className="px-6 py-4">Identification</th>
                                                <th className="px-6 py-4">Gateway</th>
                                                <th className="px-6 py-4">Status Delta</th>
                                                <th className="px-6 py-4 text-right">Overrides</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/[0.02]">
                                            {loading ? (
                                                <tr>
                                                    <td colSpan="4" className="py-20 text-center">
                                                        <div className="w-8 h-8 border-2 border-[#3B82F6]/20 border-t-[#3B82F6] rounded-full animate-spin mx-auto" />
                                                    </td>
                                                </tr>
                                            ) : (
                                                filteredOrders.map((record, idx) => {
                                                    console.log('DEBUG: Rendering record:', record);
                                                    return (
                                                        <tr key={record.id || record.order_id || idx} className={`group hover:bg-white/[0.01] transition-all ${newOrderIds.has(String(record.id || record.order_id)) ? 'bg-[#3B82F6]/5' : ''}`}>
                                                            <td className="px-6 py-4">
                                                                <div className="flex items-center gap-4">
                                                                    <div className="w-10 h-10 rounded-lg bg-[#0F0F0F] border border-white/[0.05] flex items-center justify-center text-[#3B82F6] font-bold">
                                                                        {record.customer_name?.[0] || 'U'}
                                                                    </div>
                                                                    <div>
                                                                        <div className="text-[14px] font-medium text-white">{record.order_number || `ORD-${record.order_id}`}</div>
                                                                        <div className="text-[12px] text-[#A0A0A0]">{record.customer_name || (record.customer ? `${record.customer.first_name || ''} ${record.customer.last_name || ''}`.trim() : '') || 'Anonymous Entity'}</div>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 text-[13px] text-[#A0A0A0]">{record.customer_email || (record.customer ? record.customer.email : '') || 'intel_null'}</td>
                                                            <td className="px-6 py-4">
                                                                <span className={`px-3 py-1 rounded-full text-[10px] font-medium border ${getStatusStyles(record.status)}`}>
                                                                    {record.status || 'STAGED'}
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 text-right">
                                                                <div className="flex justify-end gap-2 transition-opacity">
                                                                    <button onClick={() => handleView(record.id)} className="p-2 text-[#A0A0A0] hover:text-[#3B82F6] transition-all" title="View Details"><Eye size={16} /></button>
                                                                    <button onClick={() => handleDeleteOrder(record.id)} className="p-2 text-[#A0A0A0] hover:text-red-500 transition-all" title="Delete Order"><Trash2 size={16} /></button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modals */}
            <AnimatePresence>
                {showCreateModal && <CreateOrderModal onClose={() => setShowCreateModal(false)} onSuccess={() => { setShowCreateModal(false); fetchData(); }} />}
            </AnimatePresence>
        </div>
    );
}
