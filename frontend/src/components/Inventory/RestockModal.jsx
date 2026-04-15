import React, { useState } from 'react';
import { inventoryAPI } from '../../services/inventoryService';
import { X, Download, Package, Activity, AlertCircle, Save, Loader2, CheckCircle2 } from 'lucide-react';

export default function RestockModal({ item, onClose, onSuccess }) {
    const [quantity, setQuantity] = useState(10);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            await inventoryAPI.restockItem(item.id, {
                quantity: parseInt(quantity),
                unit_cost: parseFloat(item.cost || item.price || 0),
                notes: 'Manual restock via Matrix Console'
            });
            setSuccess(true);
            onSuccess();
        } catch (err) {
            setError(err.response?.data?.message || 'Error updating stock telemetry');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-[#0B0B0B]/80 backdrop-blur-xl flex items-center justify-center z-[100] p-6 animate-in fade-in duration-300">
            <div className="bg-[#111111] border border-[#222222] rounded-[48px] shadow-2xl max-w-lg w-full overflow-hidden relative group">
                {/* Background Accent */}
                <div className="absolute top-0 right-0 p-12 opacity-[0.02] text-[#3B82F6] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                    <Download size={200} />
                </div>

                <div className="px-10 py-10 border-b border-white/5 flex items-center justify-between relative z-10 bg-[#0B0B0B]/30">
                    <div className="flex items-center gap-6">
                        <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 shadow-xl">
                            <Download size={28} />
                        </div>
                        <div className="space-y-1">
                            <h2 className="text-[24px] font-black text-white uppercase tracking-tighter leading-none">
                                Ingest Stock
                            </h2>
                            <p className="text-[10px] font-black text-[#444] uppercase tracking-[0.3em]">Replenishment Protocol Execution</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-12 h-12 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#444] hover:text-white hover:border-[#333] transition-all"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-10 space-y-8 relative z-10">
                    <div className="bg-[#0B0B0B] border border-[#222222] rounded-3xl p-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-[#151515] border border-[#222] flex items-center justify-center text-[#3B82F6]">
                                <Package size={22} />
                            </div>
                            <div>
                                <div className="text-[14px] font-bold text-white tracking-tight">{item.asset_name}</div>
                                <div className="text-[9px] font-black text-[#444] uppercase tracking-widest">{item.sku} | NODE: {item.depot}</div>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-[24px] font-black text-white tracking-tighter leading-none">{item.quantity}</div>
                            <div className="text-[9px] font-black text-[#333] uppercase tracking-widest mt-1">Current Units</div>
                        </div>
                    </div>

                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-4 text-red-500">
                            <AlertCircle size={18} />
                            <p className="text-[11px] font-black uppercase tracking-widest">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-[#555] uppercase tracking-[0.2em] ml-2">
                                <Activity size={12} className="text-[#3B82F6]" />
                                Replenishment Quantity
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                className="w-full h-20 bg-[#0B0B0B] border border-[#222222] rounded-3xl px-8 text-[32px] text-white font-black tracking-tighter focus:border-[#3B82F6]/40 outline-none transition-all placeholder:text-[#222]"
                                required
                            />
                        </div>

                        <div className="flex gap-6">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 h-16 rounded-2xl border border-[#222222] text-[#444] font-black text-[11px] uppercase tracking-[0.2em] hover:text-white hover:border-[#333] transition-all"
                                disabled={loading || success}
                            >
                                Abort
                            </button>
                            <button
                                type="submit"
                                className={`flex-1 h-16 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all active:scale-95 shadow-2xl ${success ? 'bg-emerald-500 text-[#0B0B0B]' : 'bg-[#3B82F6] text-[#0B0B0B] hover:shadow-[0_10px_30px_rgba(59,130,246,0.3)]'}`}
                                disabled={loading || success}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={20} className="animate-spin" />
                                        Synchronizing...
                                    </>
                                ) : success ? (
                                    <>
                                        <CheckCircle2 size={20} />
                                        Protocol Successful
                                    </>
                                ) : (
                                    <>
                                        <Download size={20} />
                                        Execute Ingestion
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
