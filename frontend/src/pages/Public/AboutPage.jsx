import React, { useState } from 'react';
import {
    Building2, Target, Award, MapPin, Users,
    TrendingUp, Shield, Clock, Star, CheckCircle,
    Package, ShieldCheck, Globe, Zap, Activity,
    ChevronRight, Terminal, Database, Command,
    Award as Trophy
} from 'lucide-react';
import AnimatedStats from '../../components/Public/AnimatedStats';

export default function AboutPage() {
    const milestones = [
        { year: '2010', event: 'Genesis Phase', description: 'Established with a vision to architect high-fidelity material logistics.' },
        { year: '2015', event: 'Scalability Expansion', description: 'Operations extended to 25+ primary geo-clusters across the subcontinent.' },
        { year: '2020', event: 'Neural Integration', description: 'Deployment of the first-generation integrated logistics intelligence platform.' },
        { year: '2025', event: '850+ Enterprise Assets', description: 'Successful fulfillment of 850+ large-scale infrastructure projects.' },
    ];

    const values = [
        { icon: ShieldCheck, title: 'Asset Integrity', description: 'Every material node is certified to exceed global industry benchmarks.' },
        { icon: Clock, title: 'Temporal Fidelity', description: 'Maintaining a 98.5% on-time delivery rate across the entire network.' },
        { icon: Users, title: 'Strategic Synergy', description: 'Dedicated enterprise advisors and high-touch account synchronization.' },
        { icon: Activity, title: 'Neural Innovation', description: 'Continuous recalibration of logistics logic through AI synthesis.' },
    ];

    const warehouses = [
        { city: 'Chennai', state: 'Tamil Nadu', capacity: '30,000 MT', status: 'Operational' },
    ];

    const reviews = [
        { id: 1, name: 'Rajesh Kumar', company: 'Kumar Construction Ltd.', role: 'Project Director', rating: 5, date: 'Jan 15, 2026', text: 'Thangam Agency has been our Tier-1 strategic partner for 3 years. Their operational fidelity is unmatched.', verified: true },
        { id: 2, name: 'Priya Sharma', company: 'Sharma Builders', role: 'Chief Executive', rating: 5, date: 'Jan 10, 2026', text: 'The transparency in unit pricing and autonomous logistics tracking set a new industry standard.', verified: true },
        { id: 3, name: 'Amit Patel', company: 'Metro Infrastructure', role: 'Head of Procurement', rating: 5, date: 'Dec 28, 2025', text: 'Exceptional coordination on high-volume asset orders. The logistics grid is perfectly synchronized.', verified: true }
    ];

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-24">

            {/* ── Enterprise Header ── */}
            <section className="relative pt-32 pb-48 overflow-hidden bg-[#0D0D0D]">
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#3B82F6]/5 rounded-full blur-[120px]" />
                    <div className="absolute -bottom-24 -left-24 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px]" />
                </div>

                <div className="max-w-[1400px] mx-auto px-10 relative z-10">
                    <div className="flex items-center gap-4 mb-10">
                        <div className="h-px w-12 bg-[#3B82F6]/30" />
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.6em]">Corporate Narrative</span>
                    </div>

                    <h1 className="text-[64px] md:text-[84px] font-black text-white leading-tight tracking-tighter mb-10">
                        The <span className="text-[#3B82F6]">Thangam</span> Paradigm
                    </h1>

                    <p className="text-[20px] font-medium text-[#666] max-w-2xl leading-relaxed italic">
                        Architecting India's high-fidelity infrastructure through autonomous logistics and granular material intelligence.
                    </p>
                </div>
            </section>

            {/* ── Core Identity ── */}
            <section className="py-32 relative z-10 -mt-24">
                <div className="max-w-[1400px] mx-auto px-10">
                    <div className="bg-[#111111] border border-[#222222] rounded-[56px] p-2 overflow-hidden shadow-2xl">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                            <div className="p-16 space-y-12">
                                <div className="w-20 h-20 rounded-3xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6] shadow-inner">
                                    <Building2 size={32} />
                                </div>
                                <div className="space-y-6">
                                    <h2 className="text-[32px] font-black text-white uppercase tracking-tighter">Organization Overview</h2>
                                    <p className="text-[16px] font-medium text-[#888] leading-relaxed italic">
                                        Thangam Agency stands as the preeminent architectural material logistics aggregate in the subcontinent.
                                        We synthesize decades of domain expertise with first-principles neural logistics to empower the
                                        nation's most ambitious construction initiatives.
                                    </p>
                                </div>
                            </div>
                            <div className="bg-[#0B0B0B] rounded-[48px] p-16 flex items-center">
                                <AnimatedStats
                                    stats={[
                                        { value: 15, label: 'Temporal Years', icon: Clock, suffix: '+' },
                                        { value: 5000, label: 'Asset Clusters', icon: Package, suffix: '+' },
                                        { value: 850, label: 'Fulfillment Verticals', icon: Trophy, suffix: '+' }
                                    ]}
                                    stagger={true}
                                    duration={2500}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Axiomatic Values ── */}
            <section className="py-32">
                <div className="max-w-[1400px] mx-auto px-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="bg-[#111111] border border-[#222222] rounded-[48px] p-12 relative overflow-hidden group">
                            <Target className="absolute -right-8 -bottom-8 opacity-[0.03] rotate-12" size={240} />
                            <Target className="w-16 h-16 text-[#3B82F6] mb-10" />
                            <h3 className="text-[28px] font-black text-white uppercase tracking-tighter mb-6">Strategic Mission</h3>
                            <p className="text-[15px] font-medium text-[#666] leading-relaxed italic relative z-10">
                                To engineer a transparent, hyper-efficient material fulfillment grid that leverages neural telemetry,
                                empowering large-scale infrastructure projects to achieve operational velocity while maintaining absolute fiscal control.
                            </p>
                        </div>
                        <div className="bg-[#111111] border border-[#222222] rounded-[48px] p-12 relative overflow-hidden group">
                            <Trophy className="absolute -right-8 -bottom-8 opacity-[0.03] rotate-12" size={240} />
                            <Trophy className="w-16 h-16 text-[#3B82F6] mb-10" />
                            <h3 className="text-[28px] font-black text-white uppercase tracking-tighter mb-6">Neural Vision</h3>
                            <p className="text-[15px] font-medium text-[#666] leading-relaxed italic relative z-10">
                                To establish the global gold standard for automated supply chain intelligence,
                                setting a benchmark for quality, synchronization, and neural-led innovation in
                                the architectural asset space.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Foundational Pillars ── */}
            <section className="py-32 bg-[#0D0D0D]">
                <div className="max-w-[1400px] mx-auto px-10">
                    <div className="text-center mb-24 space-y-4">
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em]">Culture & Logic</span>
                        <h2 className="text-[48px] font-black text-white tracking-tighter leading-tight">Axiomatic Principles</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                        {values.map((v, i) => (
                            <div key={i} className="bg-[#111111] border border-[#222222] rounded-[40px] p-10 group hover:border-[#3B82F6]/40 hover:-translate-y-2 transition-all shadow-2xl">
                                <div className="w-16 h-16 rounded-2xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6] mb-8 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all">
                                    <v.icon size={28} />
                                </div>
                                <h3 className="text-[13px] font-black text-white uppercase tracking-[0.2em] mb-4 group-hover:text-[#3B82F6] transition-colors">{v.title}</h3>
                                <p className="text-[13px] font-medium text-[#555] leading-relaxed italic">{v.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Global Distribution Hubs ── */}
            <section className="py-32">
                <div className="max-w-[1400px] mx-auto px-10">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-24 gap-8">
                        <div className="space-y-4 text-center md:text-left">
                            <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em]">Geo-Clusters</span>
                            <h2 className="text-[48px] font-black text-white tracking-tighter leading-tight">Distribution Archetypes</h2>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {warehouses.map((w, i) => (
                            <div key={i} className="bg-[#111111] border border-[#222222] rounded-[40px] p-10 group hover:border-[#3B82F6]/40 transition-all shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-5">
                                    <Database size={80} className="text-[#3B82F6]" />
                                </div>
                                <div className="flex items-start gap-6 relative z-10">
                                    <div className="w-12 h-12 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                        <MapPin size={24} />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-[20px] font-black text-white uppercase tracking-tight">{w.city}</h3>
                                        <p className="text-[11px] font-black text-[#444] uppercase tracking-widest">{w.state}</p>
                                        <div className="pt-4 flex items-center justify-between">
                                            <span className="text-[11px] font-black text-[#3B82F6] uppercase tracking-widest">Asset Volume: {w.capacity}</span>
                                            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-lg text-[9px] font-black uppercase tracking-widest">{w.status}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Validation Matrix ── */}
            <section className="py-32 bg-[#0D0D0D]">
                <div className="max-w-[1400px] mx-auto px-10">
                    <div className="text-center mb-24 space-y-4">
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em]">Testimonials</span>
                        <h2 className="text-[48px] font-black text-white tracking-tighter leading-tight">Identity Validation</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        {reviews.map((r) => (
                            <div key={r.id} className="bg-[#111111] border border-[#222222] rounded-[40px] p-10 shadow-2xl flex flex-col justify-between group">
                                <div className="space-y-8">
                                    <div className="flex items-center justify-between">
                                        <div className="flex gap-1">
                                            {[...Array(r.rating)].map((_, i) => <Star key={i} size={14} className="fill-[#3B82F6] text-[#3B82F6]" />)}
                                        </div>
                                        {r.verified && (
                                            <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-1.5 px-3 py-1 bg-emerald-500/5 border border-emerald-500/20 rounded-lg">
                                                <CheckCircle size={10} /> Verified Protocol
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-[15px] font-medium text-[#888] italic leading-relaxed">"{r.text}"</p>
                                </div>
                                <div className="mt-12 pt-8 border-t border-[#222222] flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[11px] font-black text-[#3B82F6]">
                                        {r.name[0]}
                                    </div>
                                    <div>
                                        <div className="text-[13px] font-black text-white uppercase tracking-tight">{r.name}</div>
                                        <div className="text-[9px] font-black text-[#444] uppercase tracking-widest">{r.role} @ {r.company}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Compliance Grid ── */}
            <section className="py-32">
                <div className="max-w-[1400px] mx-auto px-10 text-center space-y-16">
                    <div className="space-y-4">
                        <h3 className="text-[32px] font-black text-white tracking-tighter uppercase">Global Standards Audit</h3>
                        <p className="text-[14px] font-medium text-[#666] italic max-w-2xl mx-auto">Maintaining peak operational compliance through multi-layered regulatory benchmarking.</p>
                    </div>

                    <div className="flex flex-wrap justify-center gap-8">
                        {[
                            { id: 'ISO 9001:2015', label: 'Quality Systems' },
                            { id: 'ISO 14001:2015', label: 'Environmental' },
                            { id: 'OHSAS 18001', label: 'Health & Safety' },
                            { id: 'BIS CERTIFIED', label: 'Standards Bureau' }
                        ].map((c) => (
                            <div key={c.id} className="bg-[#111111] border border-[#222222] px-8 py-6 rounded-[32px] text-center min-w-[240px] group hover:border-[#3B82F6]/40 transition-all shadow-xl">
                                <div className="text-[18px] font-black text-white tracking-tighter mb-1 select-none">{c.id}</div>
                                <div className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.3em]">{c.label}</div>
                            </div>
                        ))}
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
