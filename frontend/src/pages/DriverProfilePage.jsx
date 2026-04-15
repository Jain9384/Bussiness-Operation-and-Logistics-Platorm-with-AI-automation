import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { employeeAPI } from '../services/employeeService';
import {
    ArrowLeft, User, Phone, Mail, Building2, Briefcase, Star,
    Truck, MapPin, Shield, Calendar, Clock, CheckCircle2,
    AlertTriangle, Package, TrendingUp, Award, Loader2, ChevronLeft,
    Activity, ShieldCheck, Zap, Globe, Cpu, Network, Database,
    FileText, LayoutGrid, Layers, Hexagon, MoreHorizontal, ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DriverProfilePage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [driver, setDriver] = useState(null);
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDriver = async () => {
            try {
                setLoading(true);
                const [driverRes, assignRes] = await Promise.all([
                    employeeAPI.getEmployeeById(id),
                    employeeAPI.getAssignmentHistory(id).catch(() => ({ data: { data: [] } }))
                ]);
                setDriver(driverRes.data?.data || driverRes.data);
                setAssignments(assignRes.data?.data || []);
            } catch (err) {
                console.error('Error loading driver profile:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDriver();
    }, [id]);

    const handleBack = () => {
        if (location.state?.from) {
            navigate(location.state.from);
        } else {
            navigate(-1);
        }
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'available': return '#4ADE80';
            case 'busy': case 'on_delivery': return '#3B82F6';
            case 'offline': case 'inactive': return '#EF4444';
            default: return '#A0A0A0';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0B0B0B] flex flex-col items-center justify-center gap-8 relative overflow-hidden">
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#3B82F6 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
                <div className="relative">
                    <div className="w-24 h-24 border-4 border-white/5 border-t-[#3B82F6] rounded-full animate-spin shadow-[0_0_30px_rgba(59,130,246,0.1)]" />
                    <Cpu size={32} className="text-[#3B82F6] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                </div>
                <div className="text-center space-y-2">
                    <p className="text-[12px] font-black text-[#3B82F6] uppercase tracking-[0.4em] animate-pulse italic">Interrogating Fleet Ledger...</p>
                    <p className="text-[9px] font-black text-[#333] uppercase tracking-[0.2em]">Synchronizing Agent Telemetry</p>
                </div>
            </div>
        );
    }

    if (!driver) {
        return (
            <div className="min-h-screen bg-[#0B0B0B] flex flex-col items-center justify-center p-12 text-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#3B82F6 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
                <div className="w-24 h-24 bg-red-500/10 rounded-[32px] flex items-center justify-center mb-10 border border-red-500/20 shadow-[0_0_40px_rgba(239,68,68,0.1)]">
                    <AlertTriangle size={40} className="text-red-500" />
                </div>
                <h1 className="text-white font-black text-[24px] uppercase tracking-[0.2em] mb-6 italic">Profile Nullified</h1>
                <p className="text-[#555] text-[15px] max-w-sm mb-12 font-medium leading-relaxed italic border-l-2 border-white/5 pl-6">The requested agent dossier has been expunged or is inaccessible within the strategic logistics matrix.</p>
                <button
                    onClick={handleBack}
                    className="flex items-center gap-4 px-12 py-5 bg-[#111111] border border-white/5 text-[#3B82F6] rounded-[24px] font-black text-[12px] uppercase tracking-[0.3em] hover:border-[#3B82F6]/50 transition-all shadow-2xl active:scale-95 group"
                >
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Return to Fleet Ledger
                </button>
            </div>
        );
    }

    const fullName = `${driver.first_name || ''} ${driver.last_name || ''}`.trim();
    const statusColor = getStatusColor(driver.availability_status || driver.status);
    const performanceScore = driver.performance_score || 0;

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-32 relative overflow-hidden font-sans">
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#3B82F6 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

            <div className="max-w-[1500px] mx-auto px-10 pt-16 relative z-10">

                {/* ── Premium Header ── */}
                <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex items-center justify-between mb-16 px-6 py-4 bg-[#111111]/30 backdrop-blur-3xl border border-white/5 rounded-[32px] shadow-2xl">
                    <button
                        onClick={handleBack}
                        className="group flex items-center gap-6 text-[#555] hover:text-[#3B82F6] transition-all"
                    >
                        <div className="w-14 h-14 rounded-2xl bg-[#0B0B0B] border border-white/5 flex items-center justify-center group-hover:border-[#3B82F6]/50 transition-all shadow-2xl group-hover:shadow-[0_0_20px_rgba(59,130,246,0.1)]">
                            <ChevronLeft size={24} />
                        </div>
                        <div className="space-y-0.5">
                            <span className="text-[12px] font-black uppercase tracking-[0.4em] block">Fleet Directory</span>
                            <span className="text-[9px] font-black text-[#333] uppercase tracking-[0.2em] italic font-mono lowercase">Matrix Node 104</span>
                        </div>
                    </button>

                    <div className="flex items-center gap-8">
                        <div className="text-right hidden sm:block border-r border-white/5 pr-8">
                            <div className="text-[10px] font-black text-[#333] uppercase tracking-[0.4em] mb-1 italic">Last Transmission</div>
                            <div className="text-[14px] font-black text-white tracking-widest font-mono lowercase opacity-60 italic">{new Date().toLocaleTimeString()}</div>
                        </div>
                        <div className="flex items-center gap-5 px-6 py-3 bg-[#0B0B0B] border border-white/5 rounded-2xl shadow-xl group hover:border-[#3B82F6]/30 transition-all">
                            <div className="w-2.5 h-2.5 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.4)] animate-pulse" style={{ backgroundColor: statusColor }} />
                            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-[#A0A0A0] group-hover:text-white transition-colors italic">Link Secure</span>
                        </div>
                    </div>
                </motion.div>

                {/* ── Profile Command Panel ── */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-12">

                    {/* Primary Identity Card */}
                    <motion.div
                        initial={{ x: -30, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="lg:col-span-8 bg-[#111111] border border-white/5 rounded-[48px] p-12 shadow-[0_40px_100px_rgba(0,0,0,0.8)] relative overflow-hidden group"
                    >
                        {/* Dynamic Accent */}
                        <div className="absolute top-0 right-0 w-[600px] h-full bg-gradient-to-l from-[#3B82F6]/[0.03] to-transparent pointer-events-none opacity-50" />

                        <div className="flex flex-col md:flex-row items-center md:items-start gap-12 relative z-10">
                            {/* Avatar Nexus */}
                            <div className="relative shrink-0">
                                <div
                                    className="w-48 h-48 rounded-[48px] bg-[#0B0B0B] border-[4px] flex items-center justify-center shadow-[0_20px_60px_-12px_rgba(0,0,0,0.8)] transition-transform duration-700 group-hover:scale-105 group-hover:rotate-1 relative overflow-hidden"
                                    style={{ borderColor: `${statusColor}40` }}
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-[#3B82F6]/10 to-transparent opacity-30" />
                                    <span className="text-5xl font-black text-white tracking-tighter italic z-10 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                                        {(driver.first_name?.[0] || '')}{(driver.last_name?.[0] || '')}
                                    </span>
                                </div>
                                <div className="absolute -bottom-3 -right-3 px-6 py-3 bg-[#0B0B0B] border border-white/10 rounded-[20px] shadow-2xl flex items-center gap-3 backdrop-blur-xl group-hover:border-[#3B82F6]/40 transition-all">
                                    <Star size={16} className="text-[#3B82F6] fill-[#3B82F6] drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                                    <span className="text-[18px] font-black text-white italic">{performanceScore.toFixed(1)}</span>
                                </div>
                            </div>

                            {/* Bio details */}
                            <div className="flex-1 text-center md:text-left space-y-8">
                                <div className="space-y-3">
                                    <div className="sm:inline-flex px-4 py-1.5 bg-[#3B82F6]/10 border border-[#3B82F6]/20 rounded-xl text-[#3B82F6] text-[10px] font-black uppercase tracking-[0.5em] mb-4 shadow-inner">
                                        STRATEGIC ASSET
                                    </div>
                                    <h1 className="text-5xl sm:text-6xl font-black text-white tracking-tighter italic leading-none">{fullName}</h1>
                                </div>

                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-8 py-4 border-y border-white/5">
                                    <div className="flex items-center gap-3 group/item">
                                        <div className="w-8 h-8 rounded-lg bg-[#0B0B0B] border border-white/5 flex items-center justify-center text-[#333] group-hover/item:text-[#3B82F6] transition-all shadow-inner">
                                            <Briefcase size={16} />
                                        </div>
                                        <span className="text-[13px] font-black uppercase tracking-[0.3em] text-[#555] group-hover/item:text-[#A0A0A0] transition-colors">{driver.position || 'OPERATIONS'}</span>
                                    </div>
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A]" />
                                    <div className="flex items-center gap-3 group/item">
                                        <div className="w-8 h-8 rounded-lg bg-[#0B0B0B] border border-white/5 flex items-center justify-center text-[#333] group-hover/item:text-[#3B82F6] transition-all shadow-inner">
                                            <Building2 size={16} />
                                        </div>
                                        <span className="text-[13px] font-black uppercase tracking-[0.3em] text-[#555] group-hover/item:text-[#A0A0A0] transition-colors">{driver.department || 'LOGISTICS'}</span>
                                    </div>
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A]" />
                                    <div className="flex items-center gap-3">
                                        <div className="w-2.5 h-2.5 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.2)] animate-pulse" style={{ backgroundColor: statusColor }} />
                                        <span className="text-[12px] font-black uppercase tracking-[0.4em] italic" style={{ color: statusColor }}>
                                            {driver.availability_status || driver.status || 'Active'}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4">
                                    {[
                                        { label: 'Signal Link', val: driver.phone || 'N/A', icon: Phone },
                                        { label: 'Neural Mail', val: (driver.email || 'N/A').toLowerCase(), icon: Mail },
                                        { label: 'Operational Hub', val: driver.location || 'GLOBAL', icon: MapPin },
                                        { label: 'Enlistment Date', val: driver.hire_date ? new Date(driver.hire_date).toLocaleDateString() : 'N/A', icon: Calendar }
                                    ].map((info, idx) => (
                                        <div key={idx} className="flex items-center gap-6 group/info">
                                            <div className="w-12 h-12 rounded-2xl bg-[#0B0B0B] border border-white/5 flex items-center justify-center text-[#3B82F6] group-hover/info:border-[#3B82F6]/30 transition-all shadow-xl">
                                                <info.icon size={18} />
                                            </div>
                                            <div className="text-left space-y-1">
                                                <div className="text-[10px] font-black text-[#333] uppercase tracking-[0.4em] group-hover/info:text-[#444] transition-colors">{info.label}</div>
                                                <div className="text-[15px] font-black text-white tracking-tight uppercase group-hover/info:text-[#3B82F6] transition-colors truncate max-w-[200px]">{info.val}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Reliability Nexus */}
                    <motion.div
                        initial={{ x: 30, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="lg:col-span-4 bg-[#111111] border border-white/5 rounded-[48px] p-12 flex flex-col items-center justify-center text-center shadow-[0_40px_100px_rgba(0,0,0,0.8)] relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-t from-[#3B82F6]/[0.02] to-transparent pointer-events-none" />

                        <div className="relative mb-12 group/radial">
                            <div className="absolute inset-0 bg-[#3B82F6]/10 rounded-full blur-[60px] opacity-0 group-hover/radial:opacity-100 transition-opacity duration-1000" />
                            <svg className="w-56 h-56 -rotate-90 relative z-10 transition-transform duration-1000 group-hover/radial:scale-105">
                                <circle cx="112" cy="112" r="104" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/5" />
                                <circle
                                    cx="112" cy="112" r="104" stroke="currentColor" strokeWidth="8" fill="transparent"
                                    strokeDasharray={2 * Math.PI * 104}
                                    strokeDashoffset={2 * Math.PI * 104 * (1 - (driver.reliability_score || 0) / 100)}
                                    strokeLinecap="round"
                                    className="text-[#3B82F6] transition-all duration-1000 ease-out shadow-[0_0_20px_rgba(59,130,246,0.5)]"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
                                <span className="text-7xl font-black text-white tracking-tighter italic shadow-2xl">{(driver.reliability_score || 0).toFixed(0)}<span className="text-xl font-black text-[#3B82F6] shadow-none">%</span></span>
                                <span className="text-[11px] font-black text-[#333] uppercase tracking-[0.5em] mt-3">Reliability Index</span>
                            </div>
                        </div>

                        <div className="space-y-5 w-full relative z-10">
                            <div className="flex items-center justify-between p-6 bg-[#0B0B0B] border border-white/5 rounded-3xl shadow-inner group hover:border-[#3B82F6]/30 transition-all">
                                <div className="flex items-center gap-4">
                                    <Award size={20} className="text-[#3B82F6]" />
                                    <span className="text-[12px] font-black text-[#444] uppercase tracking-[0.3em] group-hover:text-[#666] transition-colors">Asset Grade</span>
                                </div>
                                <span className="text-[14px] font-black text-white uppercase tracking-[0.2em] italic">{performanceScore >= 4 ? 'ELITE-9' : 'STANDARD'}</span>
                            </div>
                            <div className="flex items-center justify-between p-6 bg-[#0B0B0B] border border-white/5 rounded-3xl shadow-inner group hover:border-[#3B82F6]/30 transition-all">
                                <div className="flex items-center gap-4">
                                    <Shield size={20} className="text-[#3B82F6]" />
                                    <span className="text-[12px] font-black text-[#444] uppercase tracking-[0.3em] group-hover:text-[#666] transition-colors">Clearance</span>
                                </div>
                                <span className="text-[14px] font-black text-[#3B82F6] uppercase tracking-[0.2em] italic">LEVEL 4</span>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* ── Operational KPI Matrix ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                    {[
                        { label: 'Mission Count', val: assignments.length, icon: Package, color: '#3B82F6', trend: '+12%' },
                        { label: 'Avg Feedback', val: performanceScore.toFixed(1), icon: TrendingUp, color: '#4ADE80', trend: 'STABLE' },
                        { label: 'Compliance Index', val: '99.2%', icon: CheckCircle2, color: '#3B82F6', trend: '+0.4%' },
                        { label: 'Enlisted For', val: `${Math.floor((new Date() - new Date(driver.hire_date || new Date())) / (1000 * 60 * 60 * 24 * 365))} years`, icon: Clock, color: '#A0A0A0', trend: 'ASSET' }
                    ].map((stat, i) => {
                        const Icon = stat.icon;
                        return (
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: i * 0.1 }}
                                key={i}
                                className="bg-[#111111] border border-white/5 rounded-[32px] p-8 flex items-center justify-between group hover:border-[#3B82F6]/40 transition-all shadow-2xl relative overflow-hidden active:scale-95"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-white/[0.01] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="space-y-2 relative z-10">
                                    <div className="flex items-center gap-2">
                                        <div className="text-[11px] font-black text-[#333] uppercase tracking-[0.3em] group-hover:text-[#444] transition-colors">{stat.label}</div>
                                        <div className="px-1.5 py-0.5 bg-black/40 rounded-md text-[8px] font-black text-[#3B82F6] tracking-tighter shadow-inner opacity-0 group-hover:opacity-100 transition-opacity">{stat.trend}</div>
                                    </div>
                                    <div className="text-3xl font-black text-white tracking-tighter group-hover:text-[#3B82F6] transition-colors italic uppercase">{stat.val}</div>
                                </div>
                                <div className="w-16 h-16 rounded-2xl bg-[#0B0B0B] border border-white/5 flex items-center justify-center group-hover:bg-[#3B82F6]/10 transition-all shadow-xl group-hover:shadow-[0_0_20px_rgba(59,130,246,0.1)] relative z-10">
                                    <Icon size={24} style={{ color: stat.color }} className="opacity-60 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* ── Intelligence Grid ── */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                    {/* Personnel Dossier */}
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="lg:col-span-5 bg-[#111111] border border-white/5 rounded-[40px] overflow-hidden shadow-[0_40px_80px_rgba(0,0,0,0.8)] relative"
                    >
                        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.01] to-transparent pointer-events-none" />
                        <div className="px-10 py-8 border-b border-white/5 bg-[#0B0B0B]/40 flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-5">
                                <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-white/5 flex items-center justify-center text-[#3B82F6] shadow-inner">
                                    <User size={18} />
                                </div>
                                <h3 className="text-[13px] font-black text-white uppercase tracking-[0.4em] italic">Personnel Dossier</h3>
                            </div>
                            <div className="text-[9px] font-black text-[#333] uppercase tracking-[0.3em] font-mono lowercase">Verified Auth Link</div>
                        </div>
                        <div className="p-10 space-y-8 relative z-10">
                            {[
                                { label: 'Universal Asset ID', val: driver.employee_id, mono: true, icon: Database },
                                { label: 'Assigned Sector', val: driver.department || 'LOGISTICS', icon: LayoutGrid },
                                { label: 'Strategic Role', val: driver.position || 'OPERATIONS', icon: Activity },
                                { label: 'Deployment Hub', val: driver.location || 'NEXUS-7', icon: MapPin },
                                { label: 'Enlistment Timestamp', val: driver.hire_date ? new Date(driver.hire_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A', icon: FileText },
                                { label: 'Status Protocol', val: driver.status || 'Active', status: true, icon: ShieldCheck }
                            ].map((row, i) => (
                                <div key={i} className="flex items-center justify-between group/row">
                                    <div className="flex items-center gap-4">
                                        <row.icon size={14} className="text-[#222] group-hover/row:text-[#3B82F6] transition-colors" />
                                        <span className="text-[12px] font-black text-[#555] uppercase tracking-[0.3em] group-hover/row:text-[#A0A0A0] transition-colors">{row.label}</span>
                                    </div>
                                    <span className={`text-[15px] font-black tracking-tighter ${row.mono ? 'font-mono text-[#3B82F6] drop-shadow-[0_0_5px_rgba(59,130,246,0.3)]' : 'text-white'} ${row.status ? 'px-4 py-1.5 bg-[#0B0B0B] border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] italic shadow-inner' : ''}`} style={row.status ? { color: statusColor, borderColor: `${statusColor}20`, border: '1px solid' } : {}}>
                                        {row.status ? null : row.val}
                                        {row.status && (driver.status || 'Active')}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Operational Mission Ledger */}
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="lg:col-span-7 bg-[#111111] border border-white/5 rounded-[40px] overflow-hidden shadow-[0_40px_80px_rgba(0,0,0,0.8)] relative"
                    >
                        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.01] to-transparent pointer-events-none" />
                        <div className="px-10 py-8 border-b border-white/5 bg-[#0B0B0B]/40 flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-5">
                                <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-white/5 flex items-center justify-center text-[#3B82F6] shadow-inner">
                                    <Truck size={18} />
                                </div>
                                <h3 className="text-[13px] font-black text-white uppercase tracking-[0.4em] italic">Mission Ledger</h3>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-[10px] font-black text-[#333] uppercase tracking-[0.3em] italic">{assignments.length} Strategic Updates</span>
                                <div className="w-px h-6 bg-white/5" />
                                <button className="text-[10px] font-black text-[#3B82F6] hover:text-white transition-colors uppercase tracking-[0.3em] flex items-center gap-2">
                                    Full Audit <ExternalLink size={10} />
                                </button>
                            </div>
                        </div>

                        <div className="overflow-y-auto max-h-[580px] custom-scrollbar relative z-10">
                            {assignments.length === 0 ? (
                                <div className="py-48 flex flex-col items-center justify-center gap-8 text-center px-12">
                                    <div className="w-24 h-24 bg-[#0B0B0B] border border-white/5 rounded-[32px] flex items-center justify-center text-[#222] shadow-inner relative group/empty">
                                        <div className="absolute inset-0 bg-[#3B82F6]/5 rounded-[32px] opacity-0 group-hover/empty:opacity-100 transition-opacity" />
                                        <Layers size={40} className="relative z-10" />
                                    </div>
                                    <div className="space-y-4">
                                        <p className="text-[13px] font-black text-[#444] uppercase tracking-[0.4em] italic">No mission data found in archives</p>
                                        <p className="text-[10px] font-black text-[#222] uppercase tracking-[0.2em]">Matrix is currently clear</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="divide-y divide-white/[0.03]">
                                    {assignments.slice(0, 15).map((a, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.1 * i }}
                                            className="px-10 py-8 flex items-center justify-between hover:bg-[#3B82F6]/[0.02] transition-all group/mission relative overflow-hidden"
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-r from-[#3B82F6]/[0.02] to-transparent opacity-0 group-hover/mission:opacity-100 transition-opacity" />
                                            <div className="flex items-center gap-8 relative z-10">
                                                <div className="w-14 h-14 rounded-2xl bg-[#0B0B0B] border border-white/5 flex items-center justify-center text-[#3B82F6] group-hover/mission:border-[#3B82F6]/40 transition-all shadow-xl rotate-0 group-hover/mission:rotate-3">
                                                    <Package size={22} className="opacity-60 group-hover/mission:opacity-100 transition-opacity" />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="text-[16px] font-black text-white tracking-tighter group-hover/mission:text-[#3B82F6] transition-colors italic uppercase">{a.order_number || `MISSION-0x${a.order_id.toString(16)}`}</div>
                                                        <div className="w-1 h-1 rounded-full bg-[#333]" />
                                                        <div className="text-[10px] font-black text-emerald-500/40 uppercase tracking-widest italic font-mono lowercase">Verified Hub-C</div>
                                                    </div>
                                                    <div className="flex items-center gap-3 text-[11px] font-black text-[#333] uppercase tracking-[0.3em]">
                                                        <span>Initiated</span>
                                                        <div className="w-px h-2.5 bg-[#222]" />
                                                        <span>{a.assigned_at ? new Date(a.assigned_at).toLocaleDateString() : 'N/A'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end gap-3 relative z-10">
                                                <div className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.3em] italic border shadow-2xl transition-all group-hover/mission:scale-105
                                                    ${(a.status || '').toLowerCase() === 'delivered' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 shadow-emerald-500/5' :
                                                        (a.status || '').toLowerCase() === 'cancelled' ? 'bg-red-500/10 border-red-500/30 text-red-500 shadow-red-500/5' :
                                                            'bg-[#3B82F6]/10 border-[#3B82F6]/30 text-[#3B82F6] shadow-[#3B82F6]/5'}`}
                                                >
                                                    {a.status || 'IN_TRANSIT'}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-[#111]" />
                                                    <div className="text-[10px] font-black text-[#222] tracking-[0.4em] uppercase font-mono italic">Nexus Logged</div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="p-8 border-t border-white/5 bg-[#0B0B0B]/40 flex items-center justify-center relative z-10">
                            <button className="text-[10px] font-black text-[#444] hover:text-[#3B82F6] transition-colors uppercase tracking-[0.4em] italic flex items-center gap-3">
                                <MoreHorizontal size={14} /> View All Archives
                            </button>
                        </div>
                    </motion.div>
                </div>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3B82F6; }
            `}</style>
        </div>
    );
}
