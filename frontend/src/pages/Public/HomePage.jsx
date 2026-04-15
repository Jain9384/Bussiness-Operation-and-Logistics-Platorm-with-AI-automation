import React from 'react';
import { Link } from 'react-router-dom';
import { useScrollAnimation, useStaggeredAnimation } from '../../hooks/useScrollAnimation';
import LogisticsFlowMap from '../../components/Public/LogisticsFlowMap';
import AnimatedStats from '../../components/Public/AnimatedStats';
import {
    Package,
    Building2,
    MapPin,
    TrendingUp,
    Clock,
    Shield,
    Truck,
    CheckCircle,
    ArrowRight,
    Star,
    Sparkles,
    Zap,
    ShieldCheck,
    Globe,
    Activity,
    ChevronRight,
    Command
} from 'lucide-react';

export default function HomePage() {
    const heroRef = useScrollAnimation({ animation: 'animate-fade-in', threshold: 0.1 });
    const featureRefs = useStaggeredAnimation(4, { animation: 'animate-fade-in-up', staggerDelay: 100 });
    const testimonialRefs = useStaggeredAnimation(3, { animation: 'animate-fade-in-up', staggerDelay: 150 });

    const kpis = [
        { value: 5000, label: 'Asset Universe', icon: Package, suffix: '+' },
        { value: 850, label: 'Global Projects', icon: Building2, suffix: '+' },
        { value: 45, label: 'Geo Clusters', icon: MapPin, suffix: '+' },
        { value: 98.5, label: 'Operational Fidelity', icon: TrendingUp, suffix: '%', decimals: 1 },
    ];

    const features = [
        {
            icon: Clock,
            title: 'Neural Material Sync',
            description: 'Live inventory telemetry ensures millisecond-accurate availability tracking across the supply chain.'
        },
        {
            icon: Zap,
            title: 'High-Velocity Procurement',
            description: 'Scale-optimized ordering protocols with dynamic pricing and dedicated enterprise support.'
        },
        {
            icon: Truck,
            title: 'Precision Logistics',
            description: 'Autonomous routing and real-time fleet synchronization from origin to destination.'
        },
        {
            icon: ShieldCheck,
            title: 'Integrity Assurance',
            description: 'Rigorous certification audits and quality control benchmarks for all material assets.'
        },
    ];

    const testimonials = [
        {
            name: 'Rajesh Kumar',
            company: 'Kumar Construction Ltd.',
            role: 'Project Manager',
            rating: 5,
            text: 'Thangam Agency has revolutionized our procurement cycle. Their reliability is unmatched in the enterprise space.'
        },
        {
            name: 'Priya Sharma',
            company: 'Sharma Builders',
            role: 'CEO',
            rating: 5,
            text: 'The transparency in pricing and autonomous delivery tracking have saved us significant operational costs.'
        },
        {
            name: 'Amit Patel',
            company: 'Metro Infrastructure',
            role: 'Procurement Head',
            rating: 5,
            text: 'Sophisticated service and support. The platform understands the high-stakes nature of modern infrastructure.'
        },
    ];

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30">
            {/* ── Hero Section ── */}
            <section ref={heroRef} className="relative pt-32 pb-48 overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#3B82F6]/10 rounded-full blur-[120px] animate-pulse" />
                    <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px]" />
                </div>

                <div className="max-w-[1400px] mx-auto px-10 relative z-10 text-center">
                    <div className="flex items-center justify-center gap-4 mb-10 animate-fade-in-down">
                        <div className="h-px w-12 bg-[#222222]" />
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.6em]">CONSTRUCTION EXCELLENCE INTELLIGENCE</span>
                        <div className="h-px w-12 bg-[#222222]" />
                    </div>

                    <h1 className="text-[64px] md:text-[84px] font-black text-white leading-[1.05] tracking-tighter mb-10 max-w-5xl mx-auto">
                        Architecting the Future of <span className="text-[#3B82F6]">Supply Chain</span> Dynamics
                    </h1>

                    <p className="text-[18px] md:text-[22px] font-medium text-[#666] mb-16 max-w-3xl mx-auto leading-relaxed italic">
                        The ultimate high-fidelity platform for building materials, autonomous logistics, and neural operational oversight.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-6 justify-center">
                        <Link to="/products" className="h-20 px-12 bg-[#3B82F6] text-[#0B0B0B] rounded-2xl text-[13px] font-black uppercase tracking-[0.3em] flex items-center gap-4 hover:shadow-[0_15px_40px_rgba(59,130,246,0.3)] hover:-translate-y-1 transition-all">
                            <Package size={20} />
                            Deploy Asset View
                        </Link>
                        <Link to="/about" className="h-20 px-12 bg-[#111111] border border-[#222222] text-white rounded-2xl text-[13px] font-black uppercase tracking-[0.3em] flex items-center gap-4 hover:border-[#3B82F6]/40 hover:bg-[#3B82F6]/5 transition-all">
                            <Command size={20} className="text-[#3B82F6]" />
                            The Command Logic
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── KPI Grid ── */}
            <section className="pb-32 relative z-10">
                <div className="max-w-[1400px] mx-auto px-10">
                    <div className="bg-[#111111] border border-[#222222] rounded-[56px] p-16 shadow-2xl relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-[#3B82F6]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                        <AnimatedStats stats={kpis} stagger={true} duration={2000} />
                    </div>
                </div>
            </section>

            {/* ── Real-time Telemetry ── */}
            <section className="py-32 bg-[#0D0D0D]">
                <div className="max-w-[1400px] mx-auto px-10">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 flex items-center justify-center">
                                    <Globe size={20} className="text-[#3B82F6]" />
                                </div>
                                <span className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em]">Live Synchronization</span>
                            </div>
                            <h2 className="text-[42px] font-black text-white tracking-tighter leading-tight">Neural Logistics Tracking</h2>
                            <p className="text-[14px] font-medium text-[#666] max-w-xl italic">End-to-end asset telemetry from origin to site with high-velocity updates.</p>
                        </div>
                    </div>

                    <div className="bg-[#111111] border border-[#222222] rounded-[48px] p-12 shadow-2xl">
                        <LogisticsFlowMap progress={65} status="in-transit" theme="dark" />
                    </div>
                </div>
            </section>

            {/* ── Core Capabilities ── */}
            <section className="py-32">
                <div className="max-w-[1400px] mx-auto px-10">
                    <div className="text-center mb-24 max-w-3xl mx-auto space-y-4">
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em]">Competitive Advantages</span>
                        <h2 className="text-[48px] font-black text-white tracking-tighter leading-tight text-center">Engineered for Scale</h2>
                        <p className="text-[16px] font-medium text-[#666] italic">We synthesize domain expertise with cutting-edge neural architectures to deliver exceptional operational fidelity.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <div ref={featureRefs[index]} key={index} className="bg-[#111111] border border-[#222222] rounded-[40px] p-10 group transition-all hover:border-[#3B82F6]/40 hover:-translate-y-2 relative overflow-hidden shadow-2xl">
                                    <div className="absolute -right-4 -bottom-4 opacity-[0.02] group-hover:scale-110 transition-transform duration-700">
                                        <Icon size={140} className="text-[#3B82F6]" />
                                    </div>
                                    <div className="w-16 h-16 rounded-[24px] bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6] mb-8 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all">
                                        <Icon size={28} />
                                    </div>
                                    <h3 className="text-[14px] font-black text-white uppercase tracking-[0.2em] mb-4 group-hover:text-[#3B82F6] transition-colors">{feature.title}</h3>
                                    <p className="text-[13px] font-medium text-[#555] leading-relaxed italic">{feature.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ── Testimonials ── */}
            <section className="py-32 bg-[#0D0D0D]">
                <div className="max-w-[1400px] mx-auto px-10 text-center mb-24 max-w-3xl mx-auto space-y-4">
                    <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em]">Validation</span>
                    <h2 className="text-[48px] font-black text-white tracking-tighter leading-tight text-center">Enterprise Trust</h2>
                </div>

                <div className="max-w-[1400px] mx-auto px-10 grid grid-cols-1 md:grid-cols-3 gap-10 mb-20">
                    {testimonials.map((testimonial, index) => (
                        <div ref={testimonialRefs[index]} key={index} className="bg-[#111111] border border-[#222222] rounded-[40px] p-10 shadow-2xl">
                            <div className="flex gap-1 mb-8">
                                {[...Array(testimonial.rating)].map((_, i) => (
                                    <Star key={i} size={16} className="fill-[#3B82F6] text-[#3B82F6]" />
                                ))}
                            </div>
                            <p className="text-[15px] font-medium text-[#888] mb-10 italic leading-relaxed">
                                "{testimonial.text}"
                            </p>
                            <div className="pt-8 border-t border-[#222222] flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-[#0B0B0B] border border-[#222222] flex items-center justify-center">
                                    <span className="text-[12px] font-black text-[#3B82F6]">{testimonial.name[0]}</span>
                                </div>
                                <div className="text-left">
                                    <div className="text-[13px] font-black text-white uppercase tracking-tight">{testimonial.name}</div>
                                    <div className="text-[10px] font-black text-[#444] uppercase tracking-widest">{testimonial.role} @ {testimonial.company}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="text-center">
                    <Link to="/reviews" className="inline-flex items-center gap-4 text-[11px] font-black text-[#3B82F6] uppercase tracking-[0.4em] hover:gap-6 transition-all group">
                        Browse Global Review Ledger
                        <ChevronRight size={16} />
                    </Link>
                </div>
            </section>

            {/* ── Trust Grid ── */}
            <section className="py-32">
                <div className="max-w-[1400px] mx-auto px-10">
                    <div className="flex flex-wrap justify-center items-center gap-8 opacity-30 group hover:opacity-100 transition-opacity duration-1000">
                        {['ISO 9001:2015', 'ISO 14001:2015', 'OHSAS 18001', 'BIS CERTIFIED', 'MSME REGISTERED'].map((cert) => (
                            <div key={cert} className="flex items-center gap-3 px-8 py-4 bg-[#111111] border border-[#222222] rounded-2xl grayscale hover:grayscale-0 transition-all">
                                <CheckCircle size={16} className="text-[#3B82F6]" />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">{cert}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA Segment ── */}
            <section className="py-48 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[#3B82F6] to-[#A68F55]" />
                <div className="absolute inset-0 bg-black/5 backdrop-blur-[20px]" />
                <div className="max-w-[1400px] mx-auto px-10 relative z-10 text-center">
                    <h2 className="text-[54px] md:text-[74px] font-black text-[#0B0B0B] tracking-tighter leading-none mb-10">Initiate Collaboration</h2>
                    <p className="text-[18px] font-bold text-[#0B0B0B]/60 mb-16 max-w-2xl mx-auto italic">
                        Join the high-stakes network of construction leaders relying on Thangam Agency for neural-grade material fulfillment.
                    </p>
                    <div className="flex justify-center">
                        <Link to="/products" className="h-24 px-16 bg-[#0B0B0B] text-white rounded-[32px] text-[15px] font-black uppercase tracking-[0.4em] flex items-center gap-6 hover:shadow-[0_25px_60px_rgba(0,0,0,0.5)] hover:-translate-y-2 transition-all">
                            Browse Product Grid
                            <ArrowRight size={24} />
                        </Link>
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
