import React from 'react';
import { Package, Clock, AlertTriangle, Truck, MapPin, ChevronRight, Activity, Zap, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

export const OrdersModule = ({ orders, riskEngine }) => {
    // Determine overall risk to map visual styling
    const isElevated = riskEngine?.alertLevel === 'HIGH' || riskEngine?.alertLevel === 'CRITICAL';

    return (
        <div className={`h-full bg-[#0B0B0B]/40 flex flex-col overflow-hidden`}>
            {/* Header Data Strip */}
            <div className="px-8 py-4 bg-[#0B0B0B] border-b border-white/[0.03] flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                    <span className="text-[10px] font-black text-[#333] uppercase tracking-[0.2em] italic">Link Verified</span>
                </div>
                <div className="text-[10px] font-black text-[#3B82F6] uppercase tracking-widest font-mono lowercase bg-[#3B82F6]/5 px-3 py-1 rounded-lg border border-[#3B82F6]/10 italic">
                    {orders?.length || 0} Assets In Grid
                </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-8 custom-scrollbar space-y-5">
                {orders && orders.length > 0 ? (
                    orders.slice(0, 10).map((order, idx) => (
                        <motion.div
                            key={order.id || order.orderId}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="bg-[#111111]/80 border border-white/5 rounded-[24px] p-5 hover:border-[#3B82F6]/30 transition-all group cursor-pointer relative overflow-hidden active:scale-[0.98]"
                        >
                            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-white/[0.01] to-transparent pointer-events-none" />

                            <div className="flex justify-between items-start mb-4">
                                <div className="space-y-1">
                                    <div className="text-[9px] font-black text-[#333] uppercase tracking-[0.3em] font-mono">{order.order_number || `ORD-${order.order_id}`}</div>
                                    <div className="text-[14px] font-black text-white tracking-tighter uppercase italic group-hover:text-[#3B82F6] transition-colors">{order.customer_name || (order.customer ? `${order.customer.first_name || ''} ${order.customer.last_name || ''}`.trim() : '') || 'Strategic Asset'}</div>
                                </div>
                                <div className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${order.status === 'delayed' || isElevated ? 'bg-red-500/10 border-red-500/20 text-red-500 shadow-red-500/5' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500 shadow-emerald-500/5'
                                    }`}>
                                    {isElevated ? 'REROUTING' : (order.status || 'STABLE')}
                                </div>
                            </div>

                            <div className="flex items-center gap-4 pt-4 border-t border-white/[0.03]">
                                <div className="flex items-center gap-2 text-[#444] group-hover:text-[#666] transition-colors">
                                    <MapPin size={12} />
                                    <span className="text-[11px] font-black uppercase tracking-tighter truncate max-w-[120px]">{order.shipping_address?.address || order.shipping_address?.city || order.destination || 'City Center Hub'}</span>
                                </div>
                                <div className="ml-auto flex items-center gap-2">
                                    <span className="text-[10px] font-black text-[#222] uppercase tracking-widest font-mono italic">{order.priority || 'Normal'}</span>
                                    <ChevronRight size={14} className="text-[#111] group-hover:text-[#3B82F6] group-hover:translate-x-1 transition-all" />
                                </div>
                            </div>
                        </motion.div>
                    ))
                ) : (
                    <div className="h-full flex flex-col items-center justify-center py-20 opacity-20">
                        <Package size={48} className="mb-6" />
                        <span className="text-[11px] font-black uppercase tracking-[0.4em]">Grid Empty</span>
                    </div>
                )}
            </div>

            {/* Contextual Weather/Traffic delay flag */}
            {isElevated && (
                <div className="p-6 bg-red-500/5 border-t border-white/5 relative group/warn overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500/[0.02] to-transparent opacity-0 group-hover/warn:opacity-100 transition-opacity" />
                    <div className="flex items-start gap-4 relative z-10">
                        <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500 border border-red-500/20 shrink-0 mt-1 shadow-lg">
                            <Zap size={16} className="animate-pulse" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-[11px] font-black text-white uppercase tracking-widest">Dynamic Rerouting Active</p>
                            <p className="text-[10px] font-medium text-red-400 leading-relaxed italic pr-4">
                                Protocol override engaging due to {riskEngine?.synthesis?.summary?.toLowerCase() || 'external disruption telemetry'}.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
