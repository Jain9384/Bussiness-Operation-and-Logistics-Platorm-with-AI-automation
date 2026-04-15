import React from 'react';
import { Package, Globe, DollarSign, CheckCircle, AlertTriangle, ChevronRight, Activity, Database, Layers, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';

export const InventoryModule = ({ inventory, riskEngine }) => {
    // Determine overall risk to map visual styling
    const isEconRisk = riskEngine?.economic?.riskLevel === 'HIGH' || riskEngine?.economic?.riskLevel === 'CRITICAL';
    const isSupplyRisk = isEconRisk || (inventory && inventory.length > 5);

    return (
        <div className={`h-full bg-[#0B0B0B]/40 flex flex-col overflow-hidden`}>
            {/* Header Data Strip */}
            <div className="px-8 py-4 bg-[#0B0B0B] border-b border-white/[0.03] flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                    <span className="text-[10px] font-black text-[#333] uppercase tracking-[0.2em] italic">Telemetry Active</span>
                </div>
                <div className="text-[10px] font-black text-[#3B82F6] uppercase tracking-widest font-mono lowercase bg-[#3B82F6]/5 px-3 py-1 rounded-lg border border-[#3B82F6]/10 italic">
                    {inventory?.length || 0} Alerts Logged
                </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-8 custom-scrollbar space-y-6">
                {/* Global Supplier/Economic Context */}
                {riskEngine?.economic && riskEngine.economic.score > 4 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-red-500/5 border border-red-500/20 rounded-[24px] p-6 relative overflow-hidden group/econ"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-red-500/[0.05] to-transparent pointer-events-none" />
                        <div className="flex items-center gap-4 mb-3 relative z-10">
                            <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 shadow-lg">
                                <Globe size={16} />
                            </div>
                            <span className="text-[11px] font-black text-white uppercase tracking-[0.2em]">Supplier Volatility Alert</span>
                        </div>
                        <p className="text-[11px] font-medium text-red-400/90 leading-relaxed italic relative z-10">
                            {riskEngine.economic.description}
                        </p>
                    </motion.div>
                )}

                {/* Specific Stock Alerts */}
                {inventory && inventory.length > 0 ? (
                    <div className="space-y-4">
                        {inventory.map((item, idx) => (
                            <motion.div
                                key={item.id || idx}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="bg-[#111111]/80 border border-white/5 rounded-[24px] p-5 hover:border-[#3B82F6]/30 transition-all group relative overflow-hidden active:scale-[0.98]"
                            >
                                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-white/[0.01] to-transparent pointer-events-none" />

                                <div className="flex justify-between items-start mb-5">
                                    <div className="space-y-1">
                                        <div className="text-[13px] font-black text-white tracking-tighter uppercase italic group-hover:text-[#3B82F6] transition-colors">{item.product_name || item.name || `Strategic Item 0x${idx.toString(16)}`}</div>
                                        <div className="text-[9px] font-black text-[#333] uppercase tracking-[0.3em] font-mono">STOCK_THRESHOLD_MET</div>
                                    </div>
                                    <span className="px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest bg-red-500/10 border border-red-500/20 text-red-500 shadow-red-500/5">
                                        REORDER
                                    </span>
                                </div>

                                <div className="space-y-3 pt-4 border-t border-white/[0.03]">
                                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest leading-none">
                                        <span className="text-[#333]">Neural Inventory Depth</span>
                                        <span className="text-red-500 font-mono italic">{item.available_quantity || item.stockLevel || 0} / {item.reorder_threshold || item.reorderPoint || 0} Units</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden border border-white/5 shadow-inner">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${Math.max(5, (item.stockLevel / item.reorderPoint) * 100)}%` }}
                                            transition={{ duration: 1, ease: "easeOut" }}
                                            className="h-full bg-gradient-to-r from-red-600/60 to-red-400 group-hover:from-red-500 group-hover:to-[#3B82F6] transition-all duration-700"
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center py-20 opacity-20">
                        <CheckCircle size={48} className="mb-6 text-emerald-500" />
                        <span className="text-[11px] font-black uppercase tracking-[0.4em]">Inventory Nominal</span>
                    </div>
                )}
            </div>
        </div>
    );
};
