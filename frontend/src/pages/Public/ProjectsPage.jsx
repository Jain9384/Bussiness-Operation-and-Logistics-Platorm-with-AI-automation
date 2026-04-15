import React from 'react';
import {
    MapPin, Calendar, Package, CheckCircle,
    ArrowRight, Building2, Home, Building,
    Construction, ChevronRight, Globe, Layers,
    Activity, ShieldCheck, Zap, Target
} from 'lucide-react';
import { useStaggeredAnimation } from '../../hooks/useScrollAnimation';

export default function ProjectsPage() {
    const projectRefs = useStaggeredAnimation(4, { animation: 'animate-fade-in-up', staggerDelay: 150 });
    const projects = [
        {
            id: 1,
            name: 'Metro Station Complex - Phase 2',
            location: 'Mumbai, Maharashtra',
            status: 'Completed',
            materials: 'Cement, Steel, Aggregates',
            timeline: '8 months',
            value: '₹12.5 Cr',
            icon: Building2,
            challenge: 'High-volume supply with critical timeline synchronization.',
            solution: 'Deployed dedicated logistics nodes with 24/7 delivery protocols.',
            outcome: '100% temporal fidelity, zero operational delays.'
        },
        {
            id: 2,
            name: 'Residential Township - Green Valley',
            location: 'Pune, Maharashtra',
            status: 'Ongoing',
            materials: 'Bricks, Tiles, Plumbing, Electrical',
            timeline: '12 months',
            value: '₹8.2 Cr',
            icon: Home,
            challenge: 'Multi-category asset coordination across distributed sites.',
            solution: 'Single-point strategic synchronization via integrated supply grid.',
            outcome: 'Procurement cycle reduced by 40%.'
        },
        {
            id: 3,
            name: 'Commercial Office Tower',
            location: 'Bangalore, Karnataka',
            status: 'Completed',
            materials: 'Glass, Steel, Cement, Paints',
            timeline: '10 months',
            value: '₹15.8 Cr',
            icon: Building,
            challenge: 'Premium grade audit-ready materials with certification mandates.',
            solution: 'Aggregated verified assets with multi-layer quality assurance.',
            outcome: 'Achieved LEED Gold certified structural integrity.'
        },
        {
            id: 4,
            name: 'Highway Bridge Infrastructure',
            location: 'Delhi-NCR',
            status: 'Completed',
            materials: 'High-grade Cement, TMT Bars, Aggregates',
            timeline: '6 months',
            value: '₹9.5 Cr',
            icon: Construction,
            challenge: 'Remote geo-cluster with restricted logistical access.',
            solution: 'Custom routing logic with specialized transit vehicles.',
            outcome: 'Fulfillment completed 14 days ahead of benchmark.'
        },
    ];

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-24">

            {/* ── Enterprise Header ── */}
            <section className="bg-[#0D0D0D] pt-32 pb-48 relative overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#3B82F6]/5 rounded-full blur-[120px]" />
                </div>

                <div className="max-w-[1400px] mx-auto px-10 relative z-10">
                    <div className="flex items-center gap-4 mb-10">
                        <div className="h-px w-12 bg-[#3B82F6]/30" />
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.6em]">Project Portfolio</span>
                    </div>

                    <h1 className="text-[64px] md:text-[84px] font-black text-white leading-tight tracking-tighter mb-10">
                        Institutional <span className="text-[#3B82F6]">Fulfillment</span> Ledger
                    </h1>

                    <p className="text-[20px] font-medium text-[#666] max-w-2xl leading-relaxed italic">
                        A retrospective analysis of high-stakes infrastructure deployments powered by Thangam Agency's neural logistics grid.
                    </p>
                </div>
            </section>

            {/* ── Global Impact Matrix ── */}
            <section className="relative z-20 -mt-24 mb-32 px-10">
                <div className="max-w-[1400px] mx-auto bg-[#111111] border border-[#222222] rounded-[56px] p-2 overflow-hidden shadow-2xl">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                        {[
                            { value: '850+', label: 'COMPLETED VERTICALS', icon: CheckCircle },
                            { value: '₹500+ Cr', label: 'ASSET MAGNITUDE', icon: Activity },
                            { value: '45+', label: 'GEO CLUSTERS', icon: Globe },
                            { value: '98.5%', label: 'TEMPORAL FIDELITY', icon: Zap }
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

            {/* ── Deployments Grid ── */}
            <section className="px-10 py-20">
                <div className="max-w-[1400px] mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        {projects.map((project, index) => (
                            <div ref={projectRefs[index]} key={project.id} className="bg-[#111111] border border-[#222222] rounded-[56px] p-12 group transition-all hover:border-[#3B82F6]/40 hover:-translate-y-2 relative overflow-hidden shadow-2xl">
                                <div className="absolute -right-8 -bottom-8 opacity-[0.02] rotate-12 group-hover:scale-110 transition-transform duration-700">
                                    <project.icon size={280} className="text-[#3B82F6]" />
                                </div>

                                <div className="flex items-start gap-8 mb-12 relative z-10">
                                    <div className="w-20 h-20 rounded-[32px] bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6] shadow-inner">
                                        <project.icon size={32} />
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <h3 className="text-[28px] font-black text-white tracking-tighter uppercase leading-tight group-hover:text-[#3B82F6] transition-colors">{project.name}</h3>
                                        <div className="flex items-center gap-6">
                                            <div className="flex items-center gap-2 text-[10px] font-black text-[#555] uppercase tracking-widest">
                                                <MapPin size={12} className="text-[#3B82F6]" />
                                                {project.location}
                                            </div>
                                            <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${project.status === 'Completed'
                                                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                                    : 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                                                }`}>
                                                {project.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12 relative z-10">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <Package size={16} className="text-[#3B82F6]" />
                                            <span className="text-[10px] font-black text-[#444] uppercase tracking-[0.3em]">Asset Mix</span>
                                        </div>
                                        <p className="text-[14px] font-medium text-[#888] italic leading-tight">{project.materials}</p>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <Calendar size={16} className="text-[#3B82F6]" />
                                            <span className="text-[10px] font-black text-[#444] uppercase tracking-[0.3em]">Temporal Delta</span>
                                        </div>
                                        <p className="text-[14px] font-medium text-[#888] italic leading-tight">{project.timeline} | {project.value}</p>
                                    </div>
                                </div>

                                <div className="pt-10 border-t border-[#222222] relative z-10">
                                    <button className="flex items-center gap-4 text-[11px] font-black text-[#3B82F6] uppercase tracking-[0.4em] hover:gap-6 transition-all group/btn">
                                        Access Case Analytics
                                        <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Featured Retrieval Architecture ── */}
            <section className="py-32 px-10 bg-[#0D0D0D]">
                <div className="max-w-[1400px] mx-auto">
                    <div className="text-center mb-24 space-y-4">
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em]">Integrated Analysis</span>
                        <h2 className="text-[48px] font-black text-white tracking-tighter leading-tight">Archetypal Case Study</h2>
                    </div>

                    <div className="bg-[#111111] border border-[#222222] rounded-[64px] p-16 shadow-2xl relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-[#3B82F6]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

                        <div className="flex flex-col lg:flex-row items-start gap-16 relative z-10">
                            <div className="lg:w-1/3 space-y-10">
                                <div className="w-24 h-24 rounded-[36px] bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6] shadow-inner">
                                    <Building2 size={40} />
                                </div>
                                <div className="space-y-4">
                                    <h3 className="text-[32px] font-black text-white tracking-tighter uppercase leading-none">Metro Station Complex</h3>
                                    <p className="text-[13px] font-black text-[#444] uppercase tracking-widest">MUMBAI INFRASTRUCTURE VERTICAL</p>
                                </div>
                            </div>

                            <div className="lg:w-2/3 grid grid-cols-1 md:grid-cols-3 gap-12">
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 text-[10px] font-black">!</div>
                                        <span className="text-[11px] font-black text-white uppercase tracking-widest">Logistical Friction</span>
                                    </div>
                                    <p className="text-[14px] font-medium text-[#666] italic leading-relaxed">Asset fulfillment across 50,000+ tons within hyper-sensitive transit windows.</p>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 text-[10px] font-black">V</div>
                                        <span className="text-[11px] font-black text-white uppercase tracking-widest">Neural Logic</span>
                                    </div>
                                    <p className="text-[14px] font-medium text-[#666] italic leading-relaxed">24/7 dedicated fleet synchronization with autonomous redundancy protocols.</p>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
                                            <ShieldCheck size={16} />
                                        </div>
                                        <span className="text-[11px] font-black text-white uppercase tracking-widest">Operational Success</span>
                                    </div>
                                    <ul className="space-y-4">
                                        {['ZERO DELAY TOLERANCE', 'COST OPTIMIZATION: ₹1.2 CR', 'LEED INTEGRITY AUDIT'].map((item) => (
                                            <li key={item} className="flex items-center gap-3 text-[10px] font-black text-[#444] uppercase tracking-widest">
                                                <ChevronRight size={12} className="text-[#3B82F6]" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── CTA Segment ── */}
            <section className="py-48 px-10">
                <div className="max-w-[1400px] mx-auto text-center space-y-16">
                    <div className="space-y-6">
                        <h2 className="text-[48px] md:text-[64px] font-black text-white tracking-tighter leading-tight">Ready for Institutional Scaling?</h2>
                        <p className="text-[18px] font-medium text-[#666] max-w-2xl mx-auto italic leading-relaxed">
                            Join the elite network of infrastructure leaders synchronizing their supply chains through Thangam Agency.
                        </p>
                    </div>
                    <div className="flex justify-center">
                        <button className="h-24 px-16 bg-[#3B82F6] text-[#0B0B0B] rounded-[32px] text-[15px] font-black uppercase tracking-[0.3em] flex items-center gap-6 hover:shadow-[0_20px_60px_rgba(59,130,246,0.3)] hover:-translate-y-2 transition-all">
                            Initiate Consultation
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
