import React from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle, Package, Activity, Download, ArrowUpRight, ShieldAlert } from 'lucide-react';

const LowStockAlertPanel = ({ data, onClose, onRestock }) => {
    if (!data) return null;

    return createPortal(
        <div className="fixed inset-0 bg-[#0B0B0B]/90 backdrop-blur-2xl flex items-center justify-center z-[10000] p-6 animate-in fade-in zoom-in duration-300">
            <div className="bg-[#111111] border-2 border-red-500/30 rounded-[48px] shadow-[0_0_100px_rgba(239,68,68,0.15)] max-w-xl w-full overflow-hidden relative group">
                {/* Background Accent */}
                <div className="absolute top-0 right-0 p-12 opacity-[0.03] text-red-500 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                    <ShieldAlert size={200} />
                </div>

                <div className="px-10 py-10 border-b border-white/5 flex items-center justify-between relative z-10 bg-red-500/5">
                    <div className="flex items-center gap-6">
                        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 shadow-xl animate-pulse">
                            <AlertTriangle size={28} />
                        </div>
                        <div className="space-y-1">
                            <h2 className="text-[24px] font-black text-white uppercase tracking-tighter leading-none">
                                Critical Stock Breach
                            </h2>
                            <p className="text-[10px] font-black text-red-500/60 uppercase tracking-[0.3em]">Node Inventory Depletion Detected</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-12 h-12 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#444] hover:text-white hover:border-[#333] transition-all"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-10 space-y-10 relative z-10">
                    <div className="bg-[#0B0B0B] border border-[#222222] rounded-[32px] p-8 space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-[#151515] border border-[#222] flex items-center justify-center text-[#3B82F6]">
                                    <Package size={22} />
                                </div>
                                <div>
                                    <div className="text-[14px] font-bold text-white tracking-tight uppercase">{data.product_name}</div>
                                    <div className="text-[9px] font-black text-[#444] uppercase tracking-widest font-mono lowercase">{data.sku}</div>
                                </div>
                            </div>
                            <div className="px-4 py-1.5 bg-red-500/10 border border-red-500/20 rounded-full text-[9px] font-black text-red-500 uppercase tracking-widest">
                                Status: Deficit
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-8 pt-4 border-t border-white/5">
                            <div>
                                <div className="text-[9px] font-black text-[#333] uppercase tracking-[0.2em] mb-2">Current Telemetry</div>
                                <div className="text-[32px] font-black text-red-500 tracking-tighter">{data.available_quantity}</div>
                                <div className="text-[9px] font-black text-[#222] uppercase tracking-widest mt-1">Global Units</div>
                            </div>
                            <div>
                                <div className="text-[9px] font-black text-[#333] uppercase tracking-[0.2em] mb-2">Safety Threshold</div>
                                <div className="text-[32px] font-black text-white/20 tracking-tighter">{data.reorder_threshold}</div>
                                <div className="text-[9px] font-black text-[#222] uppercase tracking-widest mt-1">Minimum Baseline</div>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-6">
                        <button
                            onClick={onClose}
                            className="flex-1 h-16 rounded-2xl border border-[#222222] text-[#444] font-black text-[11px] uppercase tracking-[0.2em] hover:text-white hover:border-[#333] transition-all"
                        >
                            Dismiss Telemetry
                        </button>
                        <button
                            onClick={() => onRestock(data)}
                            className="flex-1 h-16 bg-[#3B82F6] text-[#0B0B0B] rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:shadow-[0_10px_30px_rgba(59,130,246,0.3)] transition-all active:scale-95 shadow-2xl"
                        >
                            <Download size={20} />
                            Execute Restock Sequence
                        </button>
                    </div>

                    <div className="flex items-center justify-center gap-3 pt-4">
                        <Activity size={14} className="text-red-500" />
                        <span className="text-[9px] font-black text-[#333] uppercase tracking-[0.4em]">Sensor Node Alpha-01 Reporting Breach</span>
                    </div>
                </div>

                <div className="absolute bottom-0 right-0 p-8 opacity-[0.02] text-white pointer-events-none">
                    <ArrowUpRight size={100} />
                </div>
            </div>
        </div>,
        document.body
    );
};

export default LowStockAlertPanel;
