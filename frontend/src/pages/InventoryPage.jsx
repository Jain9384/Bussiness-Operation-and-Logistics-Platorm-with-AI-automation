import React, { useState, useEffect } from 'react';
import useModuleTracking from '../hooks/useModuleTracking';
import { inventoryAPI } from '../services/inventoryService';
import { useAuth } from '../contexts/AuthContext';
import { useRisk } from '../contexts/RiskContext';
import AddInventoryModal from '../components/Inventory/AddInventoryModal';
import RestockModal from '../components/Inventory/RestockModal';
import InventoryStatsCard from '../components/Inventory/InventoryStatsCard';
import InventoryCharts from '../components/Inventory/InventoryCharts';
import {
    Package, AlertTriangle, ClipboardList, DollarSign, Search,
    Plus, Download, Edit2, Trash2, Box, Activity, Warehouse
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function InventoryPage() {
    useModuleTracking('Inventory');
    const { currentUser } = useAuth();
    const { socket } = useRisk();
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showLowStockOnly, setShowLowStockOnly] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [showRestockModal, setShowRestockModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 100;

    const fetchInventory = async () => {
        try {
            setLoading(true);
            const response = await inventoryAPI.getAllInventory(searchTerm, page, limit);
            const data = response.data.success ? response.data.data : response.data;
            setInventory(Array.isArray(data) ? data : []);
            if (response.data.pagination) setTotalPages(response.data.pagination.totalPages);
            console.log("UI COUNT ASSET LEDGER:", Array.isArray(data) ? data.length : 0);
        } catch (err) {
            console.error('Error fetching inventory:', err);
            setInventory([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventory();

        if (socket) {
            socket.on('inventory_update', () => {
                console.log('[Inventory] Real-time update detected');
                fetchInventory();
            });
            socket.on('low_stock_alert', () => fetchInventory());
        }

        return () => {
            if (socket) {
                socket.off('inventory_update');
                socket.off('low_stock_alert');
            }
        };
    }, [searchTerm, page, socket]);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this entry?')) return;
        try {
            await inventoryAPI.deleteInventoryItem(id);
            fetchInventory();
        } catch (err) { console.error('Delete error:', err); }
    };

    const handleEdit = (item) => { setEditingItem(item); setShowModal(true); };
    const handleAddNew = () => { setEditingItem(null); setShowModal(true); };
    const handleRestock = (item) => { setEditingItem(item); setShowRestockModal(true); };

    const safeInventory = Array.isArray(inventory) ? inventory : [];
    const displayedInventory = showLowStockOnly
        ? safeInventory.filter(i => (i.quantity || 0) <= (i.threshold || 0))
        : safeInventory;

    const totalProducts = safeInventory.length;
    const lowStockCount = safeInventory.filter(i => (i.quantity || 0) <= (i.threshold || 0)).length;
    const totalStock = safeInventory.reduce((acc, curr) => acc + (curr.quantity || 0), 0);
    const totalValue = safeInventory.reduce((acc, curr) => acc + ((curr.quantity || 0) * (curr.price || 150)), 0);

    const sparklineData = [{ value: 10 }, { value: 15 }, { value: 13 }, { value: 20 }, { value: 18 }, { value: 25 }, { value: 22 }];

    return (
        <div className="space-y-10 font-['Poppins'] animate-in fade-in duration-700">
            {/* -- Header -- */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/[0.05]">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6]">
                        <Warehouse size={24} />
                    </div>
                    <div>
                        <h1 className="text-[28px] font-semibold text-white mb-1">Asset Inventory</h1>
                        <p className="text-[14px] text-[#A0A0A0]">Real-time warehouse visualization and stock intelligence</p>
                    </div>
                </div>

                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAddNew}
                    className="bg-[#3B82F6] text-black px-6 py-3 rounded-[12px] font-semibold text-[14px] flex items-center gap-2 shadow-lg shadow-[#3B82F6]/10"
                >
                    <Plus size={18} />
                    Add New Asset
                </motion.button>
            </header>

            {/* -- Stats -- */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <InventoryStatsCard title="Total Products" value={totalProducts} percentage={2.5} icon={<Package size={20} />} data={sparklineData} />
                <InventoryStatsCard title="Low Stock Warn" value={lowStockCount} percentage={-1.2} icon={<AlertTriangle size={20} />} data={sparklineData} />
                <InventoryStatsCard title="Total Units" value={totalStock.toLocaleString()} percentage={4.3} icon={<ClipboardList size={20} />} data={sparklineData} />
                <InventoryStatsCard title="Inventory Value" value={`?${(totalValue / 1000).toFixed(1)}k`} percentage={3.8} icon={<DollarSign size={20} />} data={sparklineData} />
            </div>

            {/* -- Visual Analytics -- */}
            <InventoryCharts
                distributionData={[
                    { name: 'Optimal', value: totalProducts - lowStockCount },
                    { name: 'Low Stock', value: lowStockCount },
                    { name: 'On Order', value: 3 }
                ]}
                movementData={[
                    { name: 'Jan', in: 400, out: 240 },
                    { name: 'Feb', in: 300, out: 139 },
                    { name: 'Mar', in: 200, out: 980 },
                    { name: 'Apr', in: 278, out: 390 }
                ]}
            />

            {/* -- Registry Table -- */}
            <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] overflow-hidden shadow-xl">
                <div className="p-6 border-b border-white/[0.05] flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-1 h-6 bg-[#3B82F6] rounded-full" />
                        <h2 className="text-[16px] font-semibold">Asset Ledger Registry</h2>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0]" size={16} />
                            <input
                                type="text"
                                placeholder="Search registry..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-[#0F0F0F] border border-white/[0.05] rounded-[10px] pl-10 pr-4 py-2.5 text-[13px] text-white outline-none focus:border-[#3B82F6]/30 transition-all font-medium"
                            />
                        </div>
                        <button
                            onClick={() => setShowLowStockOnly(!showLowStockOnly)}
                            className={`p-2.5 h-11 w-11 flex items-center justify-center rounded-[10px] border transition-all ${showLowStockOnly ? 'bg-[#3B82F6] text-black shadow-lg shadow-[#3B82F6]/20 border-transparent' : 'bg-[#0F0F0F] border-white/[0.05] text-[#A0A0A0]'}`}
                            title="Filter Low Stock"
                        >
                            <AlertTriangle size={18} />
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-[12px] font-medium text-[#A0A0A0] bg-white/[0.02]">
                                <th className="px-6 py-4">Asset Nomenclature</th>
                                <th className="px-6 py-4">SKU / Code</th>
                                <th className="px-6 py-4">Deployment Depot</th>
                                <th className="px-6 py-4">Initial Payload</th>
                                <th className="px-6 py-4">Integrity Status</th>
                                <th className="px-6 py-4 text-right">Overrides</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.02]">
                            {loading ? (
                                <tr><td colSpan="6" className="py-20 text-center"><div className="w-8 h-8 border-2 border-[#3B82F6]/20 border-t-[#3B82F6] rounded-full animate-spin mx-auto" /></td></tr>
                            ) : displayedInventory.map((item) => (
                                <tr key={item.id} className="group hover:bg-white/[0.01] transition-all">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-lg bg-[#0F0F0F] border border-white/[0.05] flex items-center justify-center text-[#3B82F6]">
                                                <Package size={20} />
                                            </div>
                                            <div>
                                                <div className="text-[14px] font-medium text-white">{item.asset_name}</div>
                                                <div className="text-[10px] text-[#3B82F6] font-bold uppercase tracking-wider mt-1">
                                                    {item.quantity} {item.unit} – PRICE: ₹{item.price}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-[13px] font-mono text-[#3B82F6]">{item.sku}</td>
                                    <td className="px-6 py-4 text-[13px] text-[#A0A0A0]">{item.location}</td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1.5 w-32">
                                            <div className="flex justify-between text-[10px] font-bold uppercase">
                                                <span className="text-white">{item.quantity} {item.unit}</span>
                                                <span className="text-[#444]">CRIT: {item.threshold}</span>
                                            </div>
                                            <div className="h-1 bg-[#0F0F0F] rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full transition-all duration-700 ${item.quantity <= item.threshold ? 'bg-[#3B82F6]' : 'bg-emerald-500'}`}
                                                    style={{ width: `${Math.min(100, (item.quantity / ((item.threshold || 1) * 2)) * 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-widest ${item.quantity <= 0 ? 'bg-red-500/5 text-red-500 border-red-500/10' : item.quantity <= item.threshold ? 'bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20' : 'bg-emerald-500/5 text-emerald-500 border-emerald-500/10'}`}>
                                            {item.quantity <= 0 ? 'Depleted' : item.quantity <= item.threshold ? 'Critical' : 'Nominal'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => handleRestock(item)} className="p-2 text-[#A0A0A0] hover:text-[#3B82F6] transition-all" title="Restock"><Download size={16} /></button>
                                            <button onClick={() => handleEdit(item)} className="p-2 text-[#A0A0A0] hover:text-white transition-all"><Edit2 size={16} /></button>
                                            <button onClick={() => handleDelete(item.id)} className="p-2 text-[#A0A0A0] hover:text-red-500 transition-all"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                         </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="p-6 border-t border-white/[0.05] flex items-center justify-between bg-white/[0.01]">
                    <div className="text-[12px] text-[#A0A0A0]">
                        Page <span className="text-white font-bold">{page}</span> of <span className="text-white font-bold">{totalPages}</span>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="px-4 py-2 border border-white/[0.05] rounded-[8px] text-[12px] font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/[0.05] transition-all"
                        >
                            Previous
                        </button>
                        <button 
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                            className="px-4 py-2 border border-white/[0.05] rounded-[8px] text-[12px] font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/[0.05] transition-all"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <AnimatePresence>
                {showModal && <AddInventoryModal item={editingItem} onClose={(refresh) => { setShowModal(false); if (refresh) fetchInventory(); }} />}
                {showRestockModal && <RestockModal item={editingItem} onClose={() => setShowRestockModal(false)} onSuccess={() => { setShowRestockModal(false); fetchInventory(); }} />}
            </AnimatePresence>
        </div>
    );
}
