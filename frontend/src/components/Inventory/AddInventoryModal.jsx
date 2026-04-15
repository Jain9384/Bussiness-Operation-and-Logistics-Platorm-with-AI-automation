import React, { useState, useEffect } from 'react';
import { inventoryAPI } from '../../services/inventoryService';
import { X, Package, Hash, MapPin, AlertCircle, AlertTriangle, Save, Layers, ShieldCheck, Activity, DollarSign } from 'lucide-react';

export default function AddInventoryModal({ item, onClose }) {
    const [formData, setFormData] = useState({
        asset_name: '',
        sku: '',
        location: '',
        threshold: '',
        quantity: '',
        price: '',
        unit: 'Units'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (item) {
            setFormData({
                asset_name: item.asset_name,
                sku: item.sku,
                location: item.location || '',
                threshold: item.threshold !== undefined ? item.threshold : '',
                quantity: item.quantity || '',
                price: item.price || '',
                unit: item.unit || 'Units'
            });
        }
    }, [item]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            if (item) {
                await inventoryAPI.updateInventoryItem(item.id, formData);
            } else {
                await inventoryAPI.registerAsset(formData);
            }
            onClose(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Error saving inventory item');
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-[#0B0B0B]/80 backdrop-blur-xl flex items-center justify-center z-[100] p-6 animate-in fade-in duration-300">
            <div className="bg-[#111111] border border-[#222222] rounded-[48px] shadow-2xl max-w-2xl w-full overflow-hidden relative group">
                {/* Background Accent */}
                <div className="absolute top-0 right-0 p-12 opacity-[0.02] text-[#3B82F6] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                    <Layers size={200} />
                </div>

                <div className="px-10 py-10 border-b border-white/5 flex items-center justify-between relative z-10 bg-[#0B0B0B]/30">
                    <div className="flex items-center gap-6">
                        <div className="w-14 h-14 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/20 flex items-center justify-center text-[#3B82F6] shadow-xl">
                            <Package size={28} />
                        </div>
                        <div className="space-y-1">
                            <h2 className="text-[24px] font-black text-white uppercase tracking-tighter leading-none">
                                {item ? 'Edit Asset' : 'Register Asset'}
                            </h2>
                            <p className="text-[10px] font-black text-[#444] uppercase tracking-[0.3em]">Operational Registry Synchronization</p>
                        </div>
                    </div>
                    <button
                        onClick={() => onClose(false)}
                        className="w-12 h-12 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#444] hover:text-white hover:border-[#333] transition-all"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-10 space-y-8 relative z-10">
                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-4 text-red-500">
                            <AlertCircle size={18} />
                            <p className="text-[11px] font-black uppercase tracking-widest">{error}</p>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-[#555] uppercase tracking-[0.2em] ml-2">
                                <Activity size={12} className="text-[#3B82F6]" />
                                Asset Nomenclature
                            </label>
                            <input
                                type="text"
                                name="asset_name"
                                value={formData.asset_name}
                                onChange={handleChange}
                                required
                                className="w-full h-14 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[13px] text-white font-bold focus:border-[#3B82F6]/40 outline-none transition-all placeholder:text-[#222]"
                                placeholder="e.g. CORE_WHEAT_X1"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-[#555] uppercase tracking-[0.2em] ml-2">
                                <Hash size={12} className="text-[#3B82F6]" />
                                Identifier Hash (SKU)
                            </label>
                            <input
                                type="text"
                                name="sku"
                                value={formData.sku}
                                onChange={handleChange}
                                required
                                disabled={!!item}
                                className="w-full h-14 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[13px] text-white font-mono focus:border-[#3B82F6]/40 outline-none transition-all placeholder:text-[#222] disabled:opacity-30"
                                placeholder="ASSET_ID_001"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-[#555] uppercase tracking-[0.2em] ml-2">
                                <MapPin size={12} className="text-[#3B82F6]" />
                                Deployment Depot
                            </label>
                            <input
                                type="text"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                required
                                className="w-full h-14 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[13px] text-white font-bold focus:border-[#3B82F6]/40 outline-none transition-all placeholder:text-[#222]"
                                placeholder="SECTOR_KWT_PRIMARY"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-[#555] uppercase tracking-[0.2em] ml-2">
                                <ShieldCheck size={12} className="text-[#3B82F6]" />
                                Asset Unit Metrics
                            </label>
                            <select
                                name="unit"
                                value={formData.unit}
                                onChange={handleChange}
                                className="w-full h-14 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[11px] text-white font-black uppercase tracking-widest focus:border-[#3B82F6]/40 outline-none transition-all appearance-none cursor-pointer"
                            >
                                <option value="Units">Units</option>
                                <option value="Bags">Bags</option>
                                <option value="Tons">Tons</option>
                                <option value="Kg">Kg</option>
                                <option value="Cubic Meter">Cubic Meter</option>
                                <option value="Sheets">Sheets</option>
                                <option value="Boxes">Boxes</option>
                                <option value="Sq.ft">Sq.ft</option>
                                <option value="Liters">Liters</option>
                                <option value="Rolls">Rolls</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-[#555] uppercase tracking-[0.2em] ml-2">
                                <AlertTriangle size={12} className="text-red-500" />
                                Critical Threshold
                            </label>
                            <input
                                type="number"
                                name="threshold"
                                value={formData.threshold}
                                onChange={handleChange}
                                min="0"
                                className="w-full h-14 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[13px] text-white font-bold focus:border-[#3B82F6]/40 outline-none transition-all placeholder:text-[#222]"
                                placeholder="Auto (20% of Payload)"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-[#555] uppercase tracking-[0.2em] ml-2">
                                <Package size={12} className="text-emerald-500" />
                                Initial Payload
                            </label>
                            <input
                                type="number"
                                name="quantity"
                                value={formData.quantity}
                                onChange={handleChange}
                                required
                                min="0"
                                className="w-full h-14 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[13px] text-white font-bold focus:border-[#3B82F6]/40 outline-none transition-all placeholder:text-[#222]"
                                placeholder="350"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-[#555] uppercase tracking-[0.2em] ml-2">
                                <DollarSign size={12} className="text-[#3B82F6]" />
                                Price of the Item
                            </label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                required
                                min="0"
                                step="0.01"
                                className="w-full h-14 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[13px] text-white font-bold focus:border-[#3B82F6]/40 outline-none transition-all placeholder:text-[#222]"
                                placeholder="50.00"
                            />
                        </div>
                    </div>

                    <div className="flex gap-6 mt-10">
                        <button
                            type="button"
                            onClick={() => onClose(false)}
                            className="flex-1 h-14 rounded-2xl border border-[#222222] text-[#444] font-black text-[11px] uppercase tracking-[0.2em] hover:text-white hover:border-[#333] transition-all"
                            disabled={loading}
                        >
                            Abort
                        </button>
                        <button
                            type="submit"
                            className="flex-1 h-14 bg-[#3B82F6] text-[#0B0B0B] rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:shadow-[0_10px_30px_rgba(59,130,246,0.3)] transition-all active:scale-95 disabled:opacity-50 shadow-2xl"
                            disabled={loading}
                        >
                            <Save size={18} />
                            {loading ? 'Synchronizing...' : item ? 'Update Archive' : 'Execute Registration'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
