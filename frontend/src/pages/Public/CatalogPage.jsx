import React, { useState } from 'react';
import {
    Download, FileText, Grid, List, Search, Building2,
    Wrench, Box, Mountain, Square, Paintbrush, Droplet,
    Zap, ChevronRight, Layers, Command, Activity,
    ShieldCheck, Database, Globe, ArrowRight
} from 'lucide-react';

export default function CatalogPage() {
    const [viewMode, setViewMode] = useState('grid');
    const [selectedCategory, setSelectedCategory] = useState('all');

    const categories = [
        {
            name: 'Cement & Concrete',
            items: 45,
            icon: Building2,
            subcategories: ['Portland Cement', 'White Cement', 'Ready Mix Concrete'],
            color: '#3B82F6'
        },
        {
            name: 'Steel & Metal',
            items: 38,
            icon: Wrench,
            subcategories: ['TMT Bars', 'Structural Steel', 'Metal Sheets'],
            color: '#60A5FA'
        },
        {
            name: 'Bricks & Blocks',
            items: 28,
            icon: Box,
            subcategories: ['Red Bricks', 'AAC Blocks', 'Fly Ash Bricks'],
            color: '#3B82F6'
        },
        {
            name: 'Sand & Aggregates',
            items: 22,
            icon: Mountain,
            subcategories: ['M-Sand', 'River Sand', 'Crushed Stone'],
            color: '#A855F7'
        },
        {
            name: 'Tiles & Flooring',
            items: 156,
            icon: Square,
            subcategories: ['Vitrified Tiles', 'Ceramic Tiles', 'Marble'],
            color: '#10B981'
        },
        {
            name: 'Paints & Coatings',
            items: 89,
            icon: Paintbrush,
            subcategories: ['Interior Paint', 'Exterior Paint', 'Primers'],
            color: '#EC4899'
        },
        {
            name: 'Plumbing',
            items: 67,
            icon: Droplet,
            subcategories: ['PVC Pipes', 'Fittings', 'Sanitary Ware'],
            color: '#3B82F6'
        },
        {
            name: 'Electrical',
            items: 124,
            icon: Zap,
            subcategories: ['Wires & Cables', 'Switches', 'Fixtures'],
            color: '#3B82F6'
        },
    ];

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-24">

            {/* ── Enterprise Header ── */}
            <section className="bg-[#0D0D0D] pt-32 pb-48 relative overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#3B82F6]/5 rounded-full blur-[120px]" />
                </div>

                <div className="max-w-[1400px] mx-auto px-10 relative z-10">
                    <div className="flex items-center gap-4 mb-10">
                        <div className="h-px w-12 bg-[#3B82F6]/30" />
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.6em]">Asset Repository</span>
                    </div>

                    <h1 className="text-[64px] md:text-[84px] font-black text-white leading-tight tracking-tighter mb-10">
                        Technical <span className="text-[#3B82F6]">Component</span> Index
                    </h1>

                    <p className="text-[20px] font-medium text-[#666] max-w-2xl leading-relaxed italic mb-12">
                        Comprehensive structural material specs for high-fidelity infrastructure deployments.
                    </p>

                    <button className="h-20 px-12 bg-[#3B82F6] text-[#0B0B0B] rounded-2xl text-[13px] font-black uppercase tracking-[0.4em] flex items-center gap-6 hover:shadow-[0_15px_40px_rgba(59,130,246,0.3)] hover:-translate-y-1 transition-all">
                        <Download size={20} />
                        Download Neural Ledger (PDF)
                    </button>
                </div>
            </section>

            {/* ── Inventory Dynamics ── */}
            <section className="relative z-20 -mt-24 mb-32 px-10">
                <div className="max-w-[1400px] mx-auto bg-[#111111] border border-[#222222] rounded-[56px] p-2 overflow-hidden shadow-2xl">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                        {[
                            { value: '5,000+', label: 'TOTAL ASSET NODES', icon: Layers },
                            { value: '8', label: 'PRIMARY VERTICALS', icon: Database },
                            { value: '200+', label: 'GLOBAL BRANDS', icon: Globe },
                            { value: '100%', label: 'QUALITY CERTIFIED', icon: ShieldCheck }
                        ].map((stat, i) => (
                            <div key={i} className="bg-[#0B0B0B] rounded-[48px] p-12 text-center space-y-4 group hover:bg-[#111111] transition-all">
                                <div className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em] mb-4 group-hover:text-[#3B82F6] transition-colors">{stat.label}</div>
                                <div className="text-[42px] font-black text-white tracking-tighter">{stat.value}</div>
                                <div className="flex justify-center">
                                    <stat.icon size={20} className="text-[#222] group-hover:text-[#3B82F6] transition-colors" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Category Architecture Grid ── */}
            <section className="px-10 py-20">
                <div className="max-w-[1400px] mx-auto">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-24 gap-8">
                        <div className="space-y-4">
                            <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em]">Browse Grid</span>
                            <h2 className="text-[48px] font-black text-white tracking-tighter leading-tight">Asset Categorization</h2>
                        </div>

                        <div className="flex items-center bg-[#111111] rounded-2xl p-1 border border-[#222222]">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-4 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-[#3B82F6] text-[#0B0B0B] shadow-xl' : 'text-[#333] hover:text-[#A0A0A0]'}`}
                            >
                                <Grid size={20} />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-4 rounded-xl transition-all ${viewMode === 'list' ? 'bg-[#3B82F6] text-[#0B0B0B] shadow-xl' : 'text-[#333] hover:text-[#A0A0A0]'}`}
                            >
                                <List size={20} />
                            </button>
                        </div>
                    </div>

                    {viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                            {categories.map((category, index) => (
                                <div key={index} className="bg-[#111111] border border-[#222222] rounded-[48px] p-10 group transition-all hover:border-[#3B82F6]/40 hover:-translate-y-2 relative overflow-hidden shadow-2xl flex flex-col justify-between">
                                    <div className="absolute -right-4 -bottom-4 opacity-[0.02] group-hover:scale-110 transition-transform duration-700">
                                        <category.icon size={200} style={{ color: category.color }} />
                                    </div>

                                    <div className="space-y-8 relative z-10">
                                        <div className="w-20 h-20 rounded-[32px] bg-[#0B0B0B] border border-[#222222] flex items-center justify-center shadow-inner group-hover:shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all">
                                            <category.icon size={32} style={{ color: category.color }} />
                                        </div>
                                        <div>
                                            <h3 className="text-[20px] font-black text-white leading-tight tracking-tight uppercase group-hover:text-[#3B82F6] transition-colors">{category.name}</h3>
                                            <div className="text-[10px] font-black text-[#666] uppercase tracking-[0.2em] mt-2">{category.items} ACTIVE NODES</div>
                                        </div>

                                        <div className="pt-8 border-t border-[#222222]">
                                            <ul className="space-y-3">
                                                {category.subcategories.map((sub, i) => (
                                                    <li key={i} className="flex items-center gap-3 text-[11px] font-black text-[#444] uppercase tracking-widest">
                                                        <div className="w-1 h-1 rounded-full bg-[#333] group-hover:bg-[#3B82F6] transition-colors" />
                                                        {sub}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>

                                    <button className="w-full h-14 bg-[#0B0B0B] border border-[#222222] rounded-2xl text-[10px] font-black text-white uppercase tracking-[0.3em] flex items-center justify-center gap-4 hover:border-[#3B82F6] hover:text-[#3B82F6] transition-all relative z-10 mt-12">
                                        Access View
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {categories.map((category, index) => (
                                <div key={index} className="bg-[#111111] border border-[#222222] rounded-[32px] p-8 flex items-center gap-10 group hover:border-[#3B82F6]/30 transition-all shadow-xl">
                                    <div className="w-20 h-20 rounded-[24px] bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                        <category.icon size={32} style={{ color: category.color }} />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-[20px] font-black text-white uppercase tracking-tight group-hover:text-[#3B82F6] transition-colors">{category.name}</h3>
                                        <p className="text-[11px] font-black text-[#444] uppercase tracking-widest mt-1">{category.items} Assets Available</p>
                                    </div>
                                    <div className="flex flex-wrap gap-3 max-w-md justify-end">
                                        {category.subcategories.map((sub, i) => (
                                            <span key={i} className="px-4 py-1.5 bg-[#0B0B0B] border border-white/5 rounded-xl text-[9px] font-black text-[#555] uppercase tracking-widest">
                                                {sub}
                                            </span>
                                        ))}
                                    </div>
                                    <button className="h-16 px-10 bg-[#0B0B0B] border border-[#222222] rounded-2xl text-[10px] font-black text-white uppercase tracking-[0.3em] hover:text-[#3B82F6] hover:border-[#3B82F6] transition-all">
                                        View Vertical
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* ── Retrieval Architecture ── */}
            <section className="py-32 px-10 bg-[#0D0D0D]">
                <div className="max-w-[1400px] mx-auto">
                    <div className="text-center mb-24 space-y-4">
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em]">Documentation Sync</span>
                        <h2 className="text-[48px] font-black text-white tracking-tighter leading-tight italic">Asset Ledgers</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="bg-[#111111] border border-[#222222] rounded-[56px] p-16 group hover:border-[#3B82F6]/30 transition-all shadow-2xl relative overflow-hidden">
                            <FileText className="absolute -right-8 -bottom-8 opacity-[0.03] rotate-12" size={240} />
                            <div className="space-y-12 relative z-10">
                                <div className="w-20 h-20 rounded-3xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                    <FileText size={40} />
                                </div>
                                <div className="space-y-4">
                                    <h3 className="text-[32px] font-black text-white tracking-tighter uppercase leading-none">Neural Hierarchy Catalog</h3>
                                    <p className="text-[14px] font-medium text-[#666] italic leading-relaxed">
                                        Synchronize with the ultimate structural asset index. Contains granular specs, neural SKU mappings, and fiscal benchmarks for the entire ecosystem.
                                    </p>
                                </div>
                                <button className="h-20 w-full bg-[#3B82F6] text-[#0B0B0B] rounded-[24px] text-[13px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-6 hover:shadow-[0_15px_40px_rgba(59,130,246,0.3)] hover:-translate-y-1 transition-all">
                                    <Download size={20} />
                                    Download (12.5 MB)
                                </button>
                            </div>
                        </div>

                        <div className="bg-[#111111] border border-[#222222] rounded-[56px] p-16 group hover:border-[#3B82F6]/30 transition-all shadow-2xl relative overflow-hidden">
                            <Activity className="absolute -right-8 -bottom-8 opacity-[0.03] rotate-12" size={240} />
                            <div className="space-y-12 relative z-10">
                                <div className="w-20 h-20 rounded-3xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#666] group-hover:text-[#3B82F6] transition-colors">
                                    <Layers size={40} />
                                </div>
                                <div className="space-y-4">
                                    <h3 className="text-[32px] font-black text-white tracking-tighter uppercase leading-none">High-Velocity Ref</h3>
                                    <p className="text-[14px] font-medium text-[#666] italic leading-relaxed">
                                        Critical operational benchmarks for high-demand material clusters. Optimized for rapid procurement cycles and logistics synchronization.
                                    </p>
                                </div>
                                <button className="h-20 w-full bg-[#111111] border border-[#222222] text-white rounded-[24px] text-[13px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-6 hover:border-[#3B82F6] hover:text-[#3B82F6] transition-all">
                                    <Download size={20} />
                                    Download (3.2 MB)
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Custom Protocol CTA ── */}
            <section className="py-48 px-10">
                <div className="max-w-[1400px] mx-auto text-center space-y-12">
                    <Command size={48} className="text-[#3B82F6] mx-auto" />
                    <h2 className="text-[48px] md:text-[64px] font-black text-white tracking-tighter leading-tight uppercase">Custom Structural Logic?</h2>
                    <p className="text-[20px] font-medium text-[#666] max-w-2xl mx-auto italic leading-relaxed">
                        Initiate a strategic sync with our logistics architects for custom asset specifications and high-volume deployment protocols.
                    </p>
                    <div className="flex justify-center">
                        <button className="h-24 px-16 bg-[#3B82F6] text-[#0B0B0B] rounded-[32px] text-[15px] font-black uppercase tracking-[0.5em] flex items-center gap-6 hover:shadow-[0_20px_60px_rgba(59,130,246,0.3)] hover:-translate-y-2 transition-all">
                            Request Strategic Sync
                            <ArrowRight size={24} />
                        </button>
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
