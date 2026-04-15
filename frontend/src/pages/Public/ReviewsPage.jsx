import React, { useState } from 'react';
import {
    Star, Send, AlertCircle, CheckCircle, Clock,
    MessageSquare, ChevronRight, Activity, ShieldCheck,
    Users, TrendingUp, Zap, Command, Phone, Mail,
    LifeBuoy
} from 'lucide-react';

export default function ReviewsPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        issueType: '',
        message: ''
    });

    const reviews = [
        { id: 1, name: 'Rajesh Kumar', company: 'Kumar Construction Ltd.', rating: 5, date: 'Jan 15, 2026', text: 'Thangam Agency has been our Tier-1 strategic partner for 3 years. Their operational fidelity is unmatched.', verified: true },
        { id: 2, name: 'Priya Sharma', company: 'Sharma Builders', rating: 5, date: 'Jan 10, 2026', text: 'The transparency in unit pricing and autonomous logistics tracking set a new industry standard.', verified: true },
        { id: 3, name: 'Amit Patel', company: 'Metro Infrastructure', rating: 5, date: 'Dec 28, 2025', text: 'Exceptional coordination on high-volume asset orders. The logistics grid is perfectly synchronized.', verified: true },
        { id: 4, name: 'Sunita Reddy', company: 'Reddy Constructions', rating: 4, date: 'Dec 20, 2025', text: 'Good quality materials and competitive pricing. Logistical synchronization was maintainted throughout.', verified: true },
        { id: 5, name: 'Vikram Singh', company: 'Singh Developers', rating: 5, date: 'Dec 15, 2025', text: 'Outstanding service for our residential township project. The dedicated account manager made procurement seamless.', verified: true },
        { id: 6, name: 'Meera Joshi', company: 'Joshi Enterprises', rating: 5, date: 'Dec 5, 2025', text: 'Best in class logistics and material quality. The team resolved our urgent requirement within 24 hours!', verified: true }
    ];

    const issueTypes = [
        'DELIVERY PROTOCOL',
        'QUALITY ASSURANCE',
        'FISCAL ARCHITECTURE',
        'SYNERGY SUPPORT',
        'GENERAL FEEDBACK',
        'OTHER'
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Submission:', formData);
        alert('Thank you for your feedback. We will respond within 48 hours.');
        setFormData({ name: '', email: '', phone: '', issueType: '', message: '' });
    };

    const avgRating = (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1);

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-24">

            {/* ── Enterprise Header ── */}
            <section className="bg-[#0D0D0D] pt-32 pb-48 relative overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#3B82F6]/5 rounded-full blur-[120px]" />
                </div>

                <div className="max-w-[1400px] mx-auto px-10 relative z-10">
                    <div className="flex items-center gap-4 mb-10">
                        <div className="h-px w-12 bg-[#3B82F6]/30" />
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.6em]">Client Feedback</span>
                    </div>

                    <h1 className="text-[64px] md:text-[84px] font-black text-white leading-tight tracking-tighter mb-10">
                        Operational <span className="text-[#3B82F6]">Validation</span> Matrix
                    </h1>

                    <p className="text-[20px] font-medium text-[#666] max-w-2xl leading-relaxed italic">
                        A high-fidelity ledger of client testimonials and strategic feedback protocols for the Thangam Agency ecosystem.
                    </p>
                </div>
            </section>

            {/* ── Sentiment Summary ── */}
            <section className="relative z-20 -mt-24 mb-32 px-10">
                <div className="max-w-[1400px] mx-auto bg-[#111111] border border-[#222222] rounded-[56px] p-2 overflow-hidden shadow-2xl">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <div className="bg-[#0B0B0B] rounded-[48px] p-12 text-center space-y-4 group hover:bg-[#111111] transition-all">
                            <div className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em] mb-4 group-hover:text-[#3B82F6] transition-colors">NET SENTIMENT</div>
                            <div className="text-[64px] font-black text-white tracking-tighter leading-none">{avgRating}</div>
                            <div className="flex justify-center gap-1">
                                {[...Array(5)].map((_, i) => <Star key={i} size={18} className="fill-[#3B82F6] text-[#3B82F6]" />)}
                            </div>
                            <div className="text-[10px] font-black text-[#333] uppercase tracking-widest pt-2">VALIDATED BY {reviews.length} NODES</div>
                        </div>

                        <div className="bg-[#0B0B0B] rounded-[48px] p-12 text-center space-y-4 group hover:bg-[#111111] transition-all">
                            <div className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em] mb-4 group-hover:text-[#3B82F6] transition-colors">SATISFACTION COEFFICIENT</div>
                            <div className="text-[64px] font-black text-emerald-500 tracking-tighter leading-none">98.5%</div>
                            <div className="flex justify-center">
                                <TrendingUp size={24} className="text-[#333] group-hover:text-emerald-500 transition-colors" />
                            </div>
                            <div className="text-[10px] font-black text-[#333] uppercase tracking-widest pt-2">OPERATIONAL BENCHMARK</div>
                        </div>

                        <div className="bg-[#0B0B0B] rounded-[48px] p-12 text-center space-y-4 group hover:bg-[#111111] transition-all">
                            <div className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em] mb-4 group-hover:text-[#3B82F6] transition-colors">SYNERGY VELOCITY</div>
                            <div className="text-[64px] font-black text-white tracking-tighter leading-none">48H</div>
                            <div className="flex justify-center">
                                <Clock size={24} className="text-[#333] group-hover:text-[#3B82F6] transition-colors" />
                            </div>
                            <div className="text-[10px] font-black text-[#333] uppercase tracking-widest pt-2">MAX RESPONSE LATENCY</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Testimonials Grid ── */}
            <section className="px-10 py-20">
                <div className="max-w-[1400px] mx-auto">
                    <div className="text-center mb-24 space-y-4">
                        <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em]">Peer Reviews</span>
                        <h2 className="text-[48px] font-black text-white tracking-tighter leading-tight italic">Validated Insights</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {reviews.map((r) => (
                            <div key={r.id} className="bg-[#111111] border border-[#222222] rounded-[40px] p-10 shadow-2xl flex flex-col justify-between group hover:border-[#3B82F6]/30 transition-all">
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
                                        <div className="text-[9px] font-black text-[#444] uppercase tracking-widest">@{r.company}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Feedback Architecture ── */}
            <section className="py-32 px-10 bg-[#0D0D0D]">
                <div className="max-w-[1400px] mx-auto">
                    <div className="flex flex-col lg:flex-row gap-24 items-start">
                        <div className="lg:w-1/3 space-y-12">
                            <div className="space-y-6">
                                <div className="w-20 h-20 rounded-3xl bg-[#111111] border border-[#222222] flex items-center justify-center text-[#3B82F6] shadow-xl">
                                    <MessageSquare size={32} />
                                </div>
                                <h2 className="text-[42px] font-black text-white tracking-tighter uppercase leading-none">Synergy Feedback</h2>
                                <p className="text-[15px] font-medium text-[#666] italic leading-relaxed">
                                    Share your operational insights or report logistical friction. Our synchronization team resolves all inputs within a 48H duty cycle.
                                </p>
                            </div>

                            <div className="p-8 bg-[#111111] border border-[#222222] rounded-3xl space-y-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 flex items-center justify-center text-[#3B82F6]">
                                        <Phone size={18} />
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-black text-[#444] uppercase tracking-widest">URGENT INTERVENTION</div>
                                        <div className="text-[14px] font-black text-white tracking-tighter">1800 123 4567</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 flex items-center justify-center text-[#3B82F6]">
                                        <Mail size={18} />
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-black text-[#444] uppercase tracking-widest">DIGITAL PROTOCOL</div>
                                        <div className="text-[14px] font-black text-white tracking-tighter">sync@thangamagency.com</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:w-2/3 w-full">
                            <form onSubmit={handleSubmit} className="bg-[#111111] border border-[#222222] rounded-[56px] p-12 shadow-2xl space-y-10">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-[#444] uppercase tracking-[0.3em] ml-2">ORIGIN IDENTITY</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full h-16 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[13px] font-black text-white focus:border-[#3B82F6] transition-all placeholder:text-[#222]"
                                            placeholder="ENTER YOUR FULL NAME"
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-[#444] uppercase tracking-[0.3em] ml-2">COMMUNICATION NODE</label>
                                        <input
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full h-16 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[13px] font-black text-white focus:border-[#3B82F6] transition-all placeholder:text-[#222]"
                                            placeholder="EMAIL@ENTERPRISE.COM"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-[#444] uppercase tracking-[0.3em] ml-2">TELEMETRY LINK</label>
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="w-full h-16 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[13px] font-black text-white focus:border-[#3B82F6] transition-all placeholder:text-[#222]"
                                            placeholder="+91 XXXXX XXXXX"
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-[#444] uppercase tracking-[0.3em] ml-2">ISSUE CATEGORIZATION</label>
                                        <select
                                            required
                                            value={formData.issueType}
                                            onChange={(e) => setFormData({ ...formData, issueType: e.target.value })}
                                            className="w-full h-16 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 text-[11px] font-black text-white hover:border-[#3B82F6] transition-all appearance-none cursor-pointer"
                                        >
                                            <option value="" className="bg-[#0B0B0B]">SELECT PROTOCOL TYPE</option>
                                            {issueTypes.map((type) => (
                                                <option key={type} value={type} className="bg-[#0B0B0B] text-white py-4">{type}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-[#444] uppercase tracking-[0.3em] ml-2">SYNERGY INPUT</label>
                                    <textarea
                                        required
                                        rows={6}
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        className="w-full bg-[#0B0B0B] border border-[#222222] rounded-3xl p-6 text-[13px] font-black text-white focus:border-[#3B82F6] transition-all placeholder:text-[#222] resize-none"
                                        placeholder="PLEASE DESCRIBE YOUR OPERATIONAL FEEDBACK IN DETAIL..."
                                    ></textarea>
                                </div>

                                <button type="submit" className="w-full h-20 bg-[#3B82F6] text-[#0B0B0B] rounded-[24px] text-[13px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-6 hover:shadow-[0_20px_50px_rgba(59,130,246,0.3)] hover:-translate-y-2 transition-all group">
                                    Transmit Feedback Architecture
                                    <Send size={20} className="group-hover:translate-x-2 transition-transform" />
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Support Interaction ── */}
            <section className="py-24 px-10">
                <div className="max-w-[1400px] mx-auto text-center space-y-12">
                    <LifeBuoy size={48} className="text-[#3B82F6] mx-auto animate-pulse" />
                    <h2 className="text-[42px] font-black text-white tracking-tighter uppercase leading-tight">Need Immediate Synchronicity?</h2>
                    <div className="flex flex-col sm:flex-row gap-8 justify-center">
                        <div className="px-12 py-6 bg-[#111111] border border-[#222222] rounded-3xl group hover:border-[#3B82F6]/40 transition-all cursor-pointer">
                            <div className="text-[10px] font-black text-[#444] uppercase tracking-widest mb-1 group-hover:text-[#3B82F6]">INSTANT VOICE PROTOCOL</div>
                            <div className="text-[18px] font-black text-white tracking-tighter">1800 123 4567</div>
                        </div>
                        <div className="px-12 py-6 bg-[#111111] border border-[#222222] rounded-3xl group hover:border-[#3B82F6]/40 transition-all cursor-pointer">
                            <div className="text-[10px] font-black text-[#444] uppercase tracking-widest mb-1 group-hover:text-[#3B82F6]">DIRECT PACKET SYNC</div>
                            <div className="text-[18px] font-black text-white tracking-tighter">support@thangamagency.com</div>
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
