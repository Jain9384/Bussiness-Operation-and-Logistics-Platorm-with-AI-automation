import React, { useState, useEffect } from 'react';
import {
    Search, Filter, Grid, List, ArrowRight, FileText,
    Building2, Wrench, Box, Mountain, Square,
    Paintbrush, Droplet, Zap, Command, Layers,
    Activity, ChevronRight, ShoppingBag, ShieldCheck, Database
} from 'lucide-react';
import { inventoryAPI } from '../../services/inventoryService';

export default function ProductsPage() {
    const [viewMode, setViewMode] = useState('grid');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const categories = [
        'All Products',
        'Cement',
        'Steel & TMT Bars',
        'Bricks & Blocks',
        'Sand & Aggregates',
        'Tiles & Flooring',
        'Paints & Coatings',
        'Plumbing Materials',
        'Electrical Supplies'
    ];

    const getIconForCategory = (category) => {
        if (!category) return Box;
        const lower = category.toLowerCase();
        if (lower.includes('cement')) return Building2;
        if (lower.includes('steel')) return Wrench;
        if (lower.includes('brick')) return Box;
        if (lower.includes('sand')) return Mountain;
        if (lower.includes('tile')) return Square;
        if (lower.includes('paint')) return Paintbrush;
        if (lower.includes('plumb')) return Droplet;
        if (lower.includes('electr')) return Zap;
        return Database;
    };

    const getColorForCategory = (category) => {
        if (!category) return '#A0A0A0';
        const lower = category.toLowerCase();
        if (lower.includes('cement')) return '#3B82F6';
        if (lower.includes('steel')) return '#60A5FA';
        if (lower.includes('brick')) return '#3B82F6';
        if (lower.includes('sand')) return '#A855F7';
        if (lower.includes('tile')) return '#10B981';
        if (lower.includes('paint')) return '#EC4899';
        if (lower.includes('plumb')) return '#3B82F6';
        if (lower.includes('electr')) return '#3B82F6';
        return '#3B82F6';
    };

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                // Fetch up to 100 products from the database
                const response = await inventoryAPI.getAllInventory('', 1, 100);
                const data = response.data.data || response.data;
                if (Array.isArray(data)) {
                    const mappedProducts = data.map(item => ({
                        id: item.inventory_id,
                        name: item.product_name,
                        category: item.category || 'Categorized Asset',
                        brand: item.supplier_name || 'Standard Vendor',
                        specification: item.sku ? `SKU: ${item.sku}` : 'Standard Grade',
                        price: `₹${item.final_price || item.price || item.cost || '0'}/unit`,
                        unit: 'Per unit',
                        availability: item.status || 'In Stock',
                        icon: getIconForCategory(item.category),
                        color: getColorForCategory(item.category),
                        raw: item
                    }));
                    setProducts(mappedProducts);
                }
            } catch (err) {
                console.error("Error fetching live inventory:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const filteredProducts = products.filter(product => {
        const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory || (selectedCategory === 'All Products');
        const matchesSearch = (product.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (product.category || '').toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-20">

            {/* ── Enterprise Header ── */}
            <section className="bg-[#0D0D0D] pt-32 pb-48 relative overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-[#3B82F6]/5 rounded-full blur-[120px]" />
                </div>

                <div className="max-w-[1400px] mx-auto px-10 relative z-10">
                    <div className="flex items-center gap-4 mb-10">
                        <div className="h-px w-12 bg-[#3B82F6]/30" />
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.6em]">Asset Registry</span>
                    </div>

                    <h1 className="text-[64px] md:text-[84px] font-black text-white leading-tight tracking-tighter mb-10">
                        Integrated <span className="text-[#3B82F6]">Materials</span> Grid
                    </h1>

                    <p className="text-[20px] font-medium text-[#666] max-w-2xl leading-relaxed italic">
                        Real-time catalog of high-fidelity architectural assets with neural-grade specifications and transparent procurement protocols.
                    </p>
                </div>
            </section>

            {/* ── Filter & Search Controls ── */}
            <section className="relative z-20 -mt-24 mb-16 px-10">
                <div className="max-w-[1400px] mx-auto bg-[#111111] border border-[#222222] rounded-[40px] p-4 flex flex-col lg:flex-row items-center gap-4 shadow-2xl">
                    <div className="flex-1 flex items-center gap-4 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 py-4 shadow-inner group w-full lg:w-auto">
                        <Search size={18} className="text-[#333] group-focus-within:text-[#3B82F6] transition-colors" />
                        <input
                            type="text"
                            placeholder="SEARCH ENTIRE ASSET INVENTORY..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-transparent text-[11px] font-black text-white uppercase tracking-widest outline-none w-full placeholder:text-[#222]"
                        />
                    </div>

                    <div className="flex items-center gap-4 w-full lg:w-auto">
                        <div className="px-6 py-4 bg-[#0B0B0B] border border-[#222222] rounded-2xl shadow-inner">
                            <span className="text-[11px] font-black text-[#3B82F6] uppercase tracking-widest leading-none">{filteredProducts.length} Active Nodes</span>
                        </div>

                        <div className="flex items-center bg-[#0B0B0B] rounded-2xl p-1 border border-[#222222]">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-3 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-[#3B82F6] text-[#0B0B0B] shadow-xl' : 'text-[#333] hover:text-[#A0A0A0]'}`}
                            >
                                <Grid className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-3 rounded-xl transition-all ${viewMode === 'list' ? 'bg-[#3B82F6] text-[#0B0B0B] shadow-xl' : 'text-[#333] hover:text-[#A0A0A0]'}`}
                            >
                                <List className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Main Catalog Section ── */}
            <section className="px-10">
                <div className="max-w-[1400px] mx-auto">
                    <div className="flex flex-col lg:flex-row gap-12">

                        {/* ── Category Sidebar ── */}
                        <aside className="lg:w-80 flex-shrink-0">
                            <div className="bg-[#111111] border border-[#222222] rounded-[40px] p-8 shadow-2xl sticky top-24">
                                <h3 className="text-[11px] font-black text-white uppercase tracking-[0.3em] mb-10 flex items-center gap-4 font-black">
                                    <Filter size={18} className="text-[#3B82F6]" />
                                    Categorization
                                </h3>
                                <div className="space-y-2">
                                    {categories.map((category) => (
                                        <button
                                            key={category}
                                            onClick={() => setSelectedCategory(category === 'All Products' ? 'all' : category)}
                                            className={`w-full text-left px-5 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all group relative overflow-hidden ${(category === 'All Products' ? 'all' : category) === selectedCategory
                                                    ? 'bg-[#3B82F6] text-[#0B0B0B]'
                                                    : 'text-[#444] hover:text-white hover:bg-white/5'
                                                }`}
                                        >
                                            <span className="relative z-10">{category}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </aside>

                        {/* ── Product Assets Grid ── */}
                        <div className="flex-1">
                            {viewMode === 'grid' ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                                    {filteredProducts.map((product) => (
                                        <div
                                            key={product.id}
                                            className="bg-[#111111] border border-[#222222] rounded-[48px] p-10 group transition-all hover:border-[#3B82F6]/40 hover:-translate-y-2 relative overflow-hidden shadow-2xl"
                                        >
                                            <div className="absolute -right-4 -bottom-4 opacity-[0.02] group-hover:scale-110 transition-transform duration-700">
                                                <product.icon size={180} style={{ color: product.color }} />
                                            </div>

                                            <div className="flex items-start justify-between mb-8 relative z-10">
                                                <div className="w-16 h-16 rounded-[24px] bg-[#0B0B0B] border border-[#222222] flex items-center justify-center shadow-inner group-hover:shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all">
                                                    <product.icon size={28} style={{ color: product.color }} />
                                                </div>
                                                <span className="px-4 py-1.5 bg-[#0B0B0B] border border-white/5 rounded-xl text-[9px] font-black text-[#444] uppercase tracking-widest">{product.category}</span>
                                            </div>

                                            <div className="space-y-2 mb-10 relative z-10">
                                                <h3 className="text-[20px] font-black text-white leading-tight tracking-tight group-hover:text-[#3B82F6] transition-colors">{product.name}</h3>
                                                <p className="text-[11px] font-black text-[#333] uppercase tracking-widest">{product.brand} • {product.specification}</p>
                                            </div>

                                            <div className="pt-8 border-t border-[#222222] relative z-10">
                                                <div className="flex items-center justify-between mb-8">
                                                    <div>
                                                        <div className="text-[28px] font-black text-white tracking-tighter leading-none">{product.price}</div>
                                                        <div className="text-[10px] font-black text-[#333] uppercase tracking-widest mt-2">Unit Magnitude: {product.unit}</div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Available</span>
                                                    </div>
                                                </div>
                                                <button className="w-full h-14 bg-[#111111] border border-[#222222] rounded-2xl text-[11px] font-black text-white uppercase tracking-[0.3em] flex items-center justify-center gap-4 hover:border-[#3B82F6] hover:text-[#3B82F6] transition-all">
                                                    Deploy Procurement
                                                    <ChevronRight size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {filteredProducts.map((product) => (
                                        <div key={product.id} className="bg-[#111111] border border-[#222222] rounded-[32px] p-8 flex items-center gap-10 group hover:border-[#3B82F6]/30 transition-all shadow-xl">
                                            <div className="w-16 h-16 rounded-[24px] bg-[#0B0B0B] border border-[#222222] flex items-center justify-center shadow-inner group-hover:shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all">
                                                <product.icon size={28} style={{ color: product.color }} />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-4 mb-2">
                                                    <h3 className="text-[18px] font-black text-white uppercase tracking-tight group-hover:text-[#3B82F6] transition-colors">{product.name}</h3>
                                                    <span className="px-3 py-1 bg-[#0B0B0B] border border-white/5 rounded-lg text-[8px] font-black text-[#333] uppercase tracking-widest">{product.category}</span>
                                                </div>
                                                <p className="text-[11px] font-black text-[#333] uppercase tracking-widest">{product.brand} | {product.specification}</p>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-[24px] font-black text-white tracking-tighter leading-none">{product.price}</div>
                                                <div className="text-[10px] font-black text-[#333] uppercase tracking-widest mt-2">Magnitude: {product.unit}</div>
                                            </div>
                                            <button className="w-14 h-14 bg-[#0B0B0B] border border-[#222222] rounded-xl flex items-center justify-center text-[#333] hover:text-[#3B82F6] hover:border-[#3B82F6] transition-all">
                                                <ShoppingBag size={20} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Enterprise Intervention CTA ── */}
            <section className="py-48 px-10">
                <div className="max-w-[1400px] mx-auto bg-gradient-to-r from-[#3B82F6] to-[#A68F55] rounded-[64px] p-24 relative overflow-hidden text-center shadow-[0_40px_100px_rgba(0,0,0,0.5)]">
                    <div className="absolute inset-0 bg-black/5 backdrop-blur-[10px]" />
                    <div className="relative z-10 space-y-12">
                        <div className="space-y-4">
                            <h2 className="text-[48px] md:text-[64px] font-black text-[#0B0B0B] tracking-tighter leading-none">Need Strategic Deployment Assist?</h2>
                            <p className="text-[18px] font-bold text-[#0B0B0B]/60 max-w-2xl mx-auto italic leading-relaxed">
                                Our logistics engineers are available for high-volume asset selection and custom synchronization protocols.
                            </p>
                        </div>
                        <div className="flex justify-center">
                            <button className="h-20 px-12 bg-[#0B0B0B] text-white rounded-[24px] text-[13px] font-black uppercase tracking-[0.4em] flex items-center gap-6 hover:shadow-[0_20px_50px_rgba(0,0,0,0.4)] hover:-translate-y-2 transition-all">
                                Request Strategic Sync
                                <ArrowRight size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #222; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3B82F6; }
            `}</style>
        </div>
    );
}
