import React from 'react';
import {
    Tag, Percent, TrendingDown, ArrowRight, Clock,
    FileText, Building2, Wrench, Square, Paintbrush,
    Droplet, Zap, ChevronRight, Activity, ShieldCheck,
    Briefcase, Target, Layers, Command
} from 'lucide-react';

export default function OffersPage() {
    const offers = [
        { id: 1, title: 'Bulk Asset Discount', discount: '15% DELTA', description: 'Scale-optimized 15% delta on orders exceeding 500 units of premium structural cement.', minOrder: '500 Units', validity: 'Valid till Q1 2026', terms: 'Applicable on Tier-1 brands only', icon: Building2, type: 'Bulk Strategic' },
        { id: 2, title: 'TMT Structural Bundle', discount: '₹2,500/T OFF', description: 'High-velocity pricing on TMT bars for institutional deployments exceeding 10 tons.', minOrder: '10 Tons', validity: 'Valid till Q2 2026', terms: 'All FE-500D grades included', icon: Wrench, type: 'Institutional' },
        { id: 3, title: 'Flooring Synthesis Combo', discount: '20% SYNERGY', description: 'Procure architectural tiles and activate a 20% synergy on high-fidelity adhesives.', minOrder: '1000 SQ.FT', validity: 'Valid till Q1 2026', terms: 'Bundle protocol only', icon: Square, type: 'Synergy Deal' },
        { id: 4, title: 'Coating Phase Special', discount: '10+2 PROTOCOL', description: 'Purchase 10 units of premium coating and trigger 2 additional complimentary nodes.', minOrder: '10 Units', validity: 'Valid till Q1 2026', terms: 'Matching variants only', icon: Paintbrush, type: 'Promotional' },
        { id: 5, title: 'Hydraulic Package Deal', discount: '₹15,000 DELTA', description: 'Complete structural plumbing asset cluster for residential infrastructure projects.', minOrder: 'Module Pack', validity: 'Valid till Q2 2026', terms: 'Min 2-BHK requirement', icon: Droplet, type: 'Modular Pack' },
        { id: 6, title: 'Power Distribution Offer', discount: '12% KINETIC', description: 'Optimized pricing on all electrical asset clusters including neural wiring.', minOrder: '₹50,000 Val', validity: 'Valid till Q1 2026', terms: 'All Tier-1 brands included', icon: Zap, type: 'Vertical Discount' }
    ];

    const contractPricing = [
        { title: 'Annual Fulfillment Protocol', description: 'Normalize competitive asset rates across a 12-month fiscal cycle.', benefits: ['Fixed pricing architecture', 'Priority transit logic', 'Dedicated account architect', 'Flexible fiscal terms'] },
        { title: 'Project-Specific Contract', description: 'Neural-grade custom pricing for large-scale infrastructure deployments.', benefits: ['High-volume deltas', 'Phased delivery sync', 'On-site technical support', 'Quality integrity audits'] }
    ];

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-24">

            {/* ── Enterprise Header ── */}
            <section className="bg-[#0D0D0D] pt-32 pb-48 relative overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#3B82F6]/5 rounded-full blur-[120px]" />
                </div>

                <div className="max-w-[1400px] mx-auto px-10 relative z-10">
                    <div className="flex items-center gap-4 mb-10">
                        <div className="h-px w-12 bg-[#3B82F6]/30" />
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.6em]">Promotional Intelligence</span>
                    </div>

                    <h1 className="text-[64px] md:text-[84px] font-black text-white leading-tight tracking-tighter mb-10">
                        Strategic <span className="text-[#3B82F6]">Offer</span> Protocols
                    </h1>

                    <p className="text-[20px] font-medium text-[#666] max-w-2xl leading-relaxed italic">
                        High-stakes fiscal optimizations for institutional procurement and bulk asset synchronization.
                    </p>
                </div>
            </section>

            {/* ── Active Proposals Grid ── */}
            <section className="relative z-20 -mt-24 mb-32 px-10">
                <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {offers.map((offer) => (
                        <div key={offer.id} className="bg-[#111111] border border-[#222222] rounded-[56px] p-12 group transition-all hover:border-[#3B82F6]/40 hover:-translate-y-2 relative overflow-hidden shadow-2xl flex flex-col justify-between">
                            <div className="absolute -right-4 -bottom-4 opacity-[0.02] rotate-12 group-hover:scale-110 transition-transform duration-700">
                                <offer.icon size={200} className="text-[#3B82F6]" />
                            </div>

                            <div className="space-y-8 relative z-10">
                                <div className="flex items-start justify-between">
                                    <div className="w-16 h-16 rounded-[24px] bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6] shadow-inner group-hover:shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all">
                                        <offer.icon size={28} />
                                    </div>
                                    <span className="px-4 py-1.5 bg-[#3B82F6]/10 border border-[#3B82F6]/20 rounded-xl text-[9px] font-black text-[#3B82F6] uppercase tracking-widest">{offer.type}</span>
                                </div>

                                <div>
                                    <h3 className="text-[24px] font-black text-white leading-tight tracking-tight uppercase group-hover:text-[#3B82F6] transition-colors">{offer.title}</h3>
                                    <div className="h-16 w-full bg-gradient-to-r from-[#3B82F6] to-[#A68F55] rounded-2xl mt-6 flex items-center justify-center text-[22px] font-black text-[#0B0B0B] tracking-widest">
                                        {offer.discount}
                                    </div>
                                </div>

                                <p className="text-[14px] font-medium text-[#555] italic leading-relaxed">{offer.description}</p>

                                <div className="space-y-4 pt-4">
                                    <div className="flex items-center gap-3">
                                        <Layers size={14} className="text-[#3B82F6]" />
                                        <span className="text-[10px] font-black text-[#444] uppercase tracking-widest">THRESHOLD: {offer.minOrder}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Clock size={14} className="text-[#3B82F6]" />
                                        <span className="text-[10px] font-black text-[#444] uppercase tracking-widest">LIFESPAN: {offer.validity}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-10 border-t border-[#222222] relative z-10 mt-12">
                                <p className="text-[9px] font-black text-[#222] uppercase tracking-[0.2em]">* {offer.terms}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── Tiered Optimization Matrix ── */}
            <section className="py-32 px-10 bg-[#0D0D0D]">
                <div className="max-w-[1400px] mx-auto">
                    <div className="text-center mb-24 space-y-4">
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em]">Scaling Dynamics</span>
                        <h2 className="text-[48px] font-black text-white tracking-tighter leading-tight italic">Bulk Deployment Matrix</h2>
                    </div>

                    <div className="bg-[#111111] border border-[#222222] rounded-[64px] p-2 overflow-hidden shadow-2xl">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            {[
                                { delta: '5-10%', range: '₹5L - ₹10L', icon: Target },
                                { delta: '10-15%', range: '₹10L - ₹50L', icon: Zap, featured: true },
                                { delta: '15%+', range: 'ABOVE ₹50L', icon: TrendingDown }
                            ].map((tier, i) => (
                                <div key={i} className={`rounded-[56px] p-16 text-center space-y-8 transition-all ${tier.featured ? 'bg-[#3B82F6] text-[#0B0B0B] shadow-[0_20px_60px_rgba(59,130,246,0.3)]' : 'bg-[#0B0B0B] text-white'
                                    }`}>
                                    <tier.icon size={48} className={tier.featured ? 'text-[#0B0B0B]/40' : 'text-[#3B82F6]/20'} />
                                    <div>
                                        <div className="text-[64px] font-black tracking-tighter leading-none">{tier.delta}</div>
                                        <div className={`text-[11px] font-black uppercase tracking-[0.3em] mt-2 ${tier.featured ? 'text-[#0B0B0B]/60' : 'text-[#333]'}`}>Optimization Delta</div>
                                    </div>
                                    <div className={`px-6 py-3 rounded-2xl border ${tier.featured ? 'bg-white/10 border-black/10 text-[#0B0B0B]' : 'bg-[#111111] border-white/5 text-white/40'
                                        } text-[13px] font-black uppercase tracking-widest`}>
                                        Order Magnitude: {tier.range}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Institutional Contracts ── */}
            <section className="py-32 px-10">
                <div className="max-w-[1400px] mx-auto">
                    <div className="text-center mb-24 space-y-4">
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em]">Enterprise Synergy</span>
                        <h2 className="text-[48px] font-black text-white tracking-tighter leading-tight uppercase">High-Fidelity Contracts</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-6xl mx-auto">
                        {contractPricing.map((contract, index) => (
                            <div key={index} className="bg-[#111111] border border-[#222222] rounded-[56px] p-16 shadow-2xl space-y-12 group hover:border-[#3B82F6]/40 transition-all">
                                <div className="space-y-4">
                                    <h3 className="text-[32px] font-black text-white uppercase tracking-tighter leading-none group-hover:text-[#3B82F6] transition-colors">{contract.title}</h3>
                                    <p className="text-[15px] font-medium text-[#666] italic leading-relaxed">{contract.description}</p>
                                </div>
                                <ul className="space-y-6">
                                    {contract.benefits.map((benefit, i) => (
                                        <li key={i} className="flex items-center gap-4 text-[13px] font-black text-[#444] uppercase tracking-widest group-hover:text-white transition-colors">
                                            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
                                                <ShieldCheck size={16} />
                                            </div>
                                            {benefit}
                                        </li>
                                    ))}
                                </ul>
                                <button className="h-20 w-full bg-[#0B0B0B] border border-[#222222] text-white rounded-[24px] text-[11px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-6 hover:border-[#3B82F6] hover:text-[#3B82F6] transition-all">
                                    Initiate Coordination
                                    <ArrowRight size={20} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Support CTA ── */}
            <section className="py-48 px-10 bg-[#0D0D0D]">
                <div className="max-w-[1400px] mx-auto text-center space-y-16">
                    <div className="space-y-6">
                        <h2 className="text-[48px] md:text-[64px] font-black text-white tracking-tighter leading-tight uppercase">Activate Deployment Delta?</h2>
                        <p className="text-[18px] font-medium text-[#666] max-w-2xl mx-auto italic leading-relaxed">
                            Our fiscal architects are available for high-volume custom offer protocols and long-term synchronization tiers.
                        </p>
                    </div>
                    <div className="flex justify-center">
                        <button className="h-24 px-16 bg-[#3B82F6] text-[#0B0B0B] rounded-[32px] text-[15px] font-black uppercase tracking-[0.4em] flex items-center gap-6 hover:shadow-[0_20px_60px_rgba(59,130,246,0.3)] hover:-translate-y-2 transition-all">
                            Request Custom Proposal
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
