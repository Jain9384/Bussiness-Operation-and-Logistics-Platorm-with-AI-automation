import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import {
    ArrowLeft, Package, Activity, ChevronRight, User, AlertTriangle, Mail,
    Phone, RefreshCw, Car, MapPin, Thermometer, Clock, Navigation, ShieldAlert,
    CloudRain, CloudLightning, Sun, Cloud, Warehouse, DollarSign
} from 'lucide-react';
import { io } from 'socket.io-client';
import { format } from 'date-fns';
import PipelineStatus from './PipelineStatus';
import DriverAssignmentModal from './DriverAssignmentModal';

export default function OrderDetailsModal({ orderId, onClose, onUpdate }) {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [liveRisk, setLiveRisk] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        loadOrderDetails();
    }, [orderId]);

    // Setup WebSockets for Real-Time Risk Updates
    useEffect(() => {
        if (!orderId) return;

        const socket = io(process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5002');

        // Listen to room specific to this order
        socket.on(`risk_update:${orderId}`, (data) => {
            console.log('Received live risk update for order:', data);
            setLiveRisk(data);
        });

        // Global risk updates fallback
        socket.on('delivery_risk_updated', (data) => {
            if (data.orderId === orderId || data.order_id === orderId) {
                setLiveRisk(data);
            }
        });

        return () => {
            socket.off(`risk_update:${orderId}`);
            socket.off('delivery_risk_updated');
            socket.disconnect();
        };
    }, [orderId]);

    const loadOrderDetails = async () => {
        try {
            setLoading(true);
            const response = await orderService.getOrderById(orderId);
            setOrder(response.data);
            if (response.data?.delivery_risk) {
                setLiveRisk(response.data.delivery_risk);
            }
        } catch (error) {
            console.error('Error loading order details:', error);
            onClose();
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (newStatus, notes = '') => {
        setActionLoading(true);
        try {
            await orderService.updateOrderStatus(orderId, newStatus, notes);
            await loadOrderDetails();
            onUpdate();
        } catch (error) {
            alert('ERROR: ' + (error.response?.data?.message || error.message));
        } finally {
            setActionLoading(false);
        }
    };

    const handleDriverAssignment = async (driverId) => {
        setActionLoading(true);
        try {
            await orderService.assignDriver(orderId, driverId);
            await loadOrderDetails();
            onUpdate();
            setShowAssignModal(false);
        } catch (error) {
            alert('ERROR: ' + (error.response?.data?.message || error.message));
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-32">
                <div className="bg-[#111111] p-12 rounded-[24px] border border-[#222222] shadow-2xl flex flex-col items-center gap-6">
                    <div className="w-12 h-12 border-2 border-[#3B82F6]/20 border-t-[#3B82F6] rounded-full animate-spin"></div>
                    <div className="text-[11px] font-black text-[#3B82F6] uppercase tracking-[0.4em] animate-pulse">Synchronizing...</div>
                </div>
            </div>
        );
    }

    if (!order) return null;

    const driver = order?.assigned_employee;
    const driverName = driver ? `${driver.first_name} ${driver.last_name}` : null;

    return (
        <div className="block w-full max-w-[1100px] mx-auto pb-12 font-['Poppins']">
            {/* Header Section */}
            <header className="flex items-center justify-between mb-8 mt-2">
                <div className="flex items-center gap-6">
                    <button onClick={onClose} className="w-10 h-10 rounded-full bg-[#121212] border border-white/[0.05] flex items-center justify-center text-[#666] hover:text-white hover:border-white/[0.1] transition-all shadow-sm">
                        <ArrowLeft size={18} />
                    </button>
                    <div>
                        <div className="flex items-center gap-4">
                            <h2 className="text-[28px] font-bold text-white tracking-tight leading-none">{order.order_number}</h2>
                            <div className={`px-3 py-1 rounded-[6px] text-[10px] font-bold uppercase tracking-[0.05em] border ${
                                order.status === 'delivered' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                order.status === 'cancelled' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                'bg-[#D4A017]/10 text-[#D4A017] border-[#D4A017]/20'
                            }`}>
                                {order.status}
                            </div>
                        </div>
                        <p className="text-[12px] text-white/40 mt-2 font-medium flex items-center gap-2">
                            <span>Pipeline Index</span>
                            <span className="w-1 h-1 rounded-full bg-white/20" />
                            {format(new Date(order.created_at), 'MMM d, yyyy • HH:mm:ss')}
                        </p>
                    </div>
                </div>
            </header>

            <div className="space-y-[20px]">
                {/* Pipeline Card */}
                <PipelineStatus
                    order={order}
                    onStatusChange={handleStatusUpdate}
                    loading={actionLoading}
                />

                {/* Grid Container */}
                <div className="space-y-[32px]">
                    {/* ROW 1: Entity Intelligence | Inventory | Operator */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[24px]">
                        {/* 1. Entity Intelligence (Customer) */}
                        <div className="bg-[#121212] border border-white/[0.05] rounded-[12px] p-5 shadow-sm relative overflow-hidden group hover:border-[#D4A017]/30 transition-all duration-300">
                            <div className="absolute top-0 right-0 p-6 opacity-[0.03] text-[#D4A017] group-hover:opacity-[0.05] transition-opacity">
                                <User size={100} />
                            </div>
                            <div className="flex items-center gap-2 mb-6 relative z-10">
                                <div className="p-2 bg-[#D4A017]/10 rounded-lg text-[#D4A017]">
                                    <User size={16} />
                                </div>
                                <h4 className="text-[14px] font-bold text-white/50 uppercase tracking-[0.1em]">Entity Intelligence</h4>
                            </div>
                            <div className="relative z-10 space-y-1">
                                <div className="text-[15px] font-bold text-white tracking-tight">
                                    {order.customer_name || (order.customer ? `${order.customer.first_name || ''} ${order.customer.last_name || ''}`.trim() : 'Individual Client')}
                                </div>
                                <div className="text-[12px] text-white/40 font-medium tracking-wide">
                                    {order.customer?.company_name || 'Individual Gateway'}
                                </div>
                                <div className="mt-4 pt-4 border-t border-white/[0.05] text-[12px] text-white/40 font-medium tracking-wide flex flex-col gap-2">
                                    <div className="flex items-center gap-2">
                                        <Phone size={14} className="text-[#D4A017]/60" /> {order.customer?.phone || 'UNREGISTERED'}
                                    </div>
                                    {order.customer?.email && (
                                        <div className="flex items-center gap-2 text-white/60">
                                            <Mail size={14} className="text-[#D4A017]/60" /> {order.customer.email}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* 2. Inventory */}
                        <div className="bg-[#121212] border border-white/[0.05] rounded-[12px] p-5 shadow-sm relative overflow-hidden group hover:border-[#D4A017]/30 transition-all duration-300">
                            <div className="absolute top-0 right-0 p-6 opacity-[0.03] text-[#D4A017] group-hover:opacity-[0.05] transition-opacity">
                                <Package size={100} />
                            </div>
                            <div className="flex items-center gap-2 mb-6 relative z-10">
                                <div className="p-2 bg-[#D4A017]/10 rounded-lg text-[#D4A017]">
                                    <Package size={16} />
                                </div>
                                <h4 className="text-[14px] font-bold text-white/50 uppercase tracking-[0.1em]">Inventory</h4>
                            </div>
                            <div className="relative z-10">
                                <div className="text-[32px] font-black text-white leading-none font-mono tracking-tighter">
                                    {order.items?.reduce((sum, item) => sum + parseInt(item.quantity), 0) || 0}
                                </div>
                                <div className="text-[12px] text-white/40 font-bold uppercase tracking-[0.05em] mt-2">Total Units Allocated</div>
                                <div className="mt-4 pt-4 border-t border-white/[0.05] flex text-[12px] font-medium text-white/40 tracking-wide">
                                    {order.items?.length || 0} Unique SKUs
                                </div>
                            </div>
                        </div>

                        {/* 3. Operator (Allocated) */}
                        <div className="bg-[#121212] border border-white/[0.05] rounded-[12px] p-5 shadow-sm relative overflow-hidden group hover:border-[#D4A017]/30 transition-all duration-300">
                            <div className="absolute top-0 right-0 p-6 opacity-[0.03] text-emerald-500 group-hover:opacity-[0.05] transition-opacity">
                                <Car size={100} />
                            </div>
                            <div className="flex items-center gap-2 mb-6 relative z-10">
                                <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500">
                                    <Car size={16} />
                                </div>
                                <h4 className="text-[14px] font-bold text-white/50 uppercase tracking-[0.1em]">Allocated Operator</h4>
                            </div>
                            <div className="relative z-10">
                                {driver ? (
                                    <div className="space-y-4">
                                        <div className="text-[15px] font-bold text-white tracking-tight">{driverName}</div>
                                        <div className="flex justify-between items-center pt-4 border-t border-white/[0.05]">
                                            <span className="text-[12px] font-bold text-emerald-500 uppercase tracking-wider flex items-center gap-2">
                                                <span className="p-0.5 bg-emerald-500 rounded-full animate-pulse" />
                                                Active
                                            </span>
                                            <button onClick={() => setShowAssignModal(true)} className="text-[12px] font-bold text-white/40 hover:text-[#D4A017] uppercase tracking-widest flex items-center gap-1 transition-colors">
                                                Reassign <ChevronRight size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="text-[15px] font-bold text-white/20 uppercase tracking-tight italic">Unassigned</div>
                                        {order.status !== 'delivered' && order.status !== 'cancelled' && (
                                            <div className="pt-4 border-t border-white/[0.05]">
                                                <button onClick={() => setShowAssignModal(true)} className="text-[12px] text-emerald-500 font-bold uppercase tracking-widest flex items-center gap-2 hover:text-emerald-400 transition-colors">
                                                    Assign Operator <ChevronRight size={14} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* ROW 2: Asset Manifest Registry */}
                    <div className="bg-[#121212] border border-white/[0.05] rounded-[12px] p-8 shadow-sm space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="w-1 h-5 bg-[#D4A017] rounded-full" />
                            <h3 className="text-[16px] font-bold text-white uppercase tracking-[0.05em]">Asset Manifest Registry</h3>
                        </div>
                        <div className="overflow-x-auto rounded-[12px] border border-white/[0.05] bg-[#0A0A0A]">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-white/[0.02] text-[12px] font-bold text-white/40 uppercase tracking-[0.1em] border-b border-white/[0.05]">
                                        <th className="px-6 py-4">Resource</th>
                                        <th className="px-6 py-4 text-center w-32">Qty</th>
                                        <th className="px-6 py-4 text-right w-40">Unit Value</th>
                                        <th className="px-6 py-4 text-right w-40">Net</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.02]">
                                    {order.items?.map((item, i) => (
                                        <tr key={i} className="group hover:bg-white/[0.03] transition-colors odd:bg-transparent even:bg-white/[0.01]">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-white/[0.03] rounded-lg text-white/20 group-hover:text-[#D4A017]/40 transition-colors">
                                                        <Warehouse size={14} />
                                                    </div>
                                                    <div className="text-[14px] font-bold text-white tracking-tight">{item.product_name}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="text-[14px] font-bold text-white font-mono">{item.quantity}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="text-[14px] font-medium text-white/40 font-mono">${parseFloat(item.unit_price).toLocaleString()}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="text-[14px] font-black text-[#D4A017] font-mono">${parseFloat(item.total_price).toLocaleString()}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* ROW 3: Logistics Terminal | Financial Clearance */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px]">
                        {/* Logistics Terminal */}
                        <div className="bg-[#121212] border border-white/[0.05] rounded-[12px] p-8 shadow-sm group hover:border-[#3B82F6]/30 transition-all duration-300">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="p-2.5 bg-[#3B82F6]/10 rounded-xl text-[#3B82F6]">
                                    <MapPin size={20} />
                                </div>
                                <h4 className="text-[16px] font-bold text-white uppercase tracking-[0.05em]">Logistics Terminal</h4>
                            </div>
                            <div className="space-y-4">
                                <div className="text-[14px] text-white/80 font-bold uppercase tracking-[0.05em] leading-relaxed">
                                    {order.shipping_address?.street}<br />
                                    {order.shipping_address?.city}, {order.shipping_address?.state} {order.shipping_address?.zip}
                                </div>
                                <div className="pt-6 border-t border-white/[0.05] flex items-center justify-between">
                                    <span className="text-[12px] text-white/30 font-bold uppercase tracking-widest">Global Node</span>
                                    <div className="px-3 py-1 bg-white/[0.05] border border-white/[0.05] rounded-full text-[11px] font-black text-[#3B82F6] uppercase">
                                        {order.shipping_address?.country || 'INTERNAL'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Financial Clearance */}
                        <div className="bg-[#121212] border border-white/[0.05] rounded-[12px] p-8 shadow-sm group hover:border-[#D4A017]/30 transition-all duration-300">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="p-2.5 bg-[#D4A017]/10 rounded-xl text-[#D4A017]">
                                    <DollarSign size={20} />
                                </div>
                                <h4 className="text-[16px] font-bold text-white uppercase tracking-[0.05em]">Financial Clearance</h4>
                            </div>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center bg-white/[0.02] p-4 rounded-xl border border-white/[0.02]">
                                    <div className="space-y-4 w-full">
                                        <div className="flex justify-between items-center">
                                            <span className="text-[12px] text-white/40 font-bold uppercase tracking-wider">Subtotal</span>
                                            <span className="text-[14px] text-white font-mono font-bold">${parseFloat(order.subtotal || order.total_amount).toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-emerald-500/80">
                                            <span className="text-[12px] font-bold uppercase tracking-wider">Tax Adjustment</span>
                                            <span className="text-[14px] font-mono font-bold">+${parseFloat(order.tax_amount || 0).toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-2">
                                    <div className="flex justify-between items-center p-4 bg-[#D4A017] rounded-xl shadow-lg shadow-[#D4A017]/10">
                                        <span className="text-[13px] text-black font-black uppercase tracking-widest">Grand Total</span>
                                        <span className="text-[20px] font-black text-black font-mono tracking-tight">${parseFloat(order.total_amount).toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ROW 4: AI Delivery Risk Assessment */}
                {liveRisk && (
                    <div className="lg:col-span-5 md:col-span-2 bg-[#121212] border border-white/[0.05] rounded-[12px] p-[18px] relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.02] text-[#3B82F6] pointer-events-none">
                            <ShieldAlert size={120} />
                        </div>

                        <div className="flex items-center justify-between mb-6 relative z-10 border-b border-white/[0.05] pb-4">
                            <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${liveRisk.risk_level === 'CRITICAL' ? 'bg-red-500 animate-pulse' : liveRisk.risk_level === 'HIGH' ? 'bg-blue-600' : liveRisk.risk_level === 'MEDIUM' ? 'bg-blue-600' : 'bg-emerald-500'}`} />
                                <h3 className="text-[14px] font-bold text-[#EAEAEA] uppercase tracking-wider flex items-center gap-2">
                                    Live Delivery Risk Analysis
                                    <span className={`text-[10px] px-2 cursor-default py-0.5 rounded border ${liveRisk.risk_level === 'CRITICAL' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                        liveRisk.risk_level === 'HIGH' ? 'bg-blue-600/10 text-blue-500 border-blue-500/20' :
                                            liveRisk.risk_level === 'MEDIUM' ? 'bg-blue-600/10 text-blue-500 border-blue-500/20' :
                                                'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                        }`}>
                                        {liveRisk.risk_level || (liveRisk.risk_score > 8 ? 'CRITICAL' : liveRisk.risk_score > 6 ? 'HIGH' : liveRisk.risk_score > 3 ? 'MEDIUM' : 'LOW')} RISK
                                    </span>
                                </h3>
                            </div>
                            <div className="text-[10px] font-bold text-[#666] uppercase tracking-widest flex items-center gap-2">
                                <RefreshCw size={10} className="animate-spin text-[#3B82F6]" />
                                Live Monitoring
                            </div>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
                            {/* Weather Component */}
                            <div className="bg-[#0A0A0A] p-4 rounded-xl border border-white/[0.02]">
                                <div className="flex items-center gap-2 mb-3">
                                    {liveRisk.weather_condition?.toLowerCase().includes('rain') ? <CloudRain size={16} className="text-blue-400" /> :
                                        liveRisk.weather_condition?.toLowerCase().includes('storm') ? <CloudLightning size={16} className="text-red-400" /> :
                                            liveRisk.weather_condition?.toLowerCase().includes('cloud') ? <Cloud size={16} className="text-gray-400" /> :
                                                <Sun size={16} className="text-blue-400" />}
                                    <span className="text-[11px] font-bold text-[#8A8A8A] uppercase tracking-wider">Weather</span>
                                </div>
                                <div className="text-[18px] font-bold text-[#EAEAEA] capitalize mb-1">{liveRisk.weather_condition || 'Clear'}</div>
                                <div className="text-[12px] text-[#666] flex items-center gap-1 font-mono">
                                    <Thermometer size={12} /> {liveRisk.weather_temp ? `${Math.round(liveRisk.weather_temp)}°C` : 'N/A'}
                                </div>
                                {liveRisk.weather_alert && (
                                    <div className="mt-2 text-[10px] text-red-400 font-bold bg-red-400/10 px-2 py-1 rounded border border-red-400/20 truncate">
                                        {liveRisk.weather_alert}
                                    </div>
                                )}
                            </div>

                            {/* Traffic Component */}
                            <div className="bg-[#0A0A0A] p-4 rounded-xl border border-white/[0.02]">
                                <div className="flex items-center gap-2 mb-3">
                                    <Car size={16} className={liveRisk.traffic_delay_mins > 15 ? "text-red-400" : liveRisk.traffic_delay_mins > 5 ? "text-blue-400" : "text-emerald-400"} />
                                    <span className="text-[11px] font-bold text-[#8A8A8A] uppercase tracking-wider">Traffic</span>
                                </div>
                                <div className="text-[18px] font-bold text-[#EAEAEA] font-mono mb-1">
                                    {liveRisk.traffic_delay_mins > 0 ? `+${liveRisk.traffic_delay_mins}m` : 'Clear'}
                                </div>
                                <div className="text-[12px] text-[#666] flex items-center gap-1">
                                    <Clock size={12} /> Delay Time
                                </div>
                                {liveRisk.traffic_incident && (
                                    <div className="mt-2 text-[10px] text-blue-400 font-bold bg-orange-400/10 px-2 py-1 rounded border border-orange-400/20 truncate">
                                        {liveRisk.traffic_incident}
                                    </div>
                                )}
                            </div>

                            {/* Distance Component */}
                            <div className="bg-[#0A0A0A] p-4 rounded-xl border border-white/[0.02]">
                                <div className="flex items-center gap-2 mb-3">
                                    <Navigation size={16} className="text-[#3B82F6]" />
                                    <span className="text-[11px] font-bold text-[#8A8A8A] uppercase tracking-wider">Distance</span>
                                </div>
                                <div className="text-[18px] font-bold text-[#EAEAEA] font-mono mb-1">
                                    {liveRisk.distance_km ? `${liveRisk.distance_km}km` : 'N/A'}
                                </div>
                                <div className="text-[12px] text-[#666] flex items-center gap-1 uppercase tracking-tight">
                                    Total Route
                                </div>
                            </div>

                            {/* Score Component */}
                            <div className="bg-[#0A0A0A] p-4 rounded-xl border border-white/[0.02] relative overflow-hidden flex flex-col justify-center">
                                <div className="text-[11px] font-bold text-[#8A8A8A] uppercase tracking-wider mb-2 relative z-10">Factor Score</div>
                                <div className="flex items-end gap-1 relative z-10">
                                    <span className={`text-[32px] font-black leading-none font-mono ${liveRisk.risk_score > 8 ? 'text-red-500' :
                                        liveRisk.risk_score > 6 ? 'text-blue-500' :
                                            liveRisk.risk_score > 3 ? 'text-blue-500' : 'text-emerald-500'
                                        }`}>{liveRisk.risk_score || '0.0'}</span>
                                    <span className="text-[#666] text-[14px] font-bold mb-1">/10</span>
                                </div>
                            </div>

                        </div>
                    </div>
                )}

            </div>
            {/* Modals */}
            {showAssignModal && (
                <DriverAssignmentModal
                    orderId={order?.id}
                    currentDriverId={driver?.employee_id}
                    onAssign={handleDriverAssignment}
                    onClose={() => setShowAssignModal(false)}
                />
            )}
        </div>
    );
}
