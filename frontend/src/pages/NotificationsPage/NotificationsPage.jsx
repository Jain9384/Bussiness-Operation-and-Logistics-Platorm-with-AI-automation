import React, { useEffect, useState } from 'react';
import {
    Bell, Mail, AlertTriangle, AlertCircle, Settings, Package,
    TrendingDown, Filter, Eye, Check, Archive, Trash2,
    ChevronRight, Search, Inbox, Shield, Activity, X,
    CheckCircle2, Clock, MoreHorizontal
} from 'lucide-react';
import { useNotification } from '../../contexts/NotificationContext';

export default function NotificationsPage() {
    const {
        notifications,
        fetchNotifications,
        markAsRead,
        acknowledgeNotification,
        archiveNotification,
        bulkMarkAsRead
    } = useNotification();

    const [filter, setFilter] = useState({ category: 'all', priority: 'all', unread_only: false });
    const [selectedIds, setSelectedIds] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadNotifications();
    }, [filter]);

    const loadNotifications = () => {
        const filters = {};
        if (filter.category !== 'all') filters.category = filter.category;
        if (filter.priority !== 'all') filters.priority = filter.priority;
        if (filter.unread_only) filters.unread_only = true;

        fetchNotifications(filters);
    };

    const handleSelectAll = () => {
        if (selectedIds.length === notifications.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(notifications.map(n => n.notification_id));
        }
    };

    const handleBulkMarkAsRead = async () => {
        if (selectedIds.length > 0) {
            await bulkMarkAsRead(selectedIds);
            setSelectedIds([]);
        }
    };

    const getCategoryIcon = (category) => {
        switch (category?.toLowerCase()) {
            case 'inventory': return Package;
            case 'risk': return AlertTriangle;
            case 'revenue': return TrendingDown;
            case 'system': return Settings;
            default: return Bell;
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority?.toLowerCase()) {
            case 'critical': return '#EF4444';
            case 'high': return '#3B82F6';
            case 'medium': return '#3B82F6';
            case 'low': return '#60A5FA';
            default: return '#A0A0A0';
        }
    };

    const filteredNotifications = notifications.filter(n =>
        n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.message.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalCount = notifications.length;
    const unreadCount = notifications.filter(n => !n.read_at).length;
    const criticalCount = notifications.filter(n => n.priority === 'critical').length;
    const pendingAckCount = notifications.filter(n => !n.acknowledged_at && n.priority !== 'low').length;

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-20">
            <div className="max-w-[1600px] mx-auto px-8 pt-12">

                {/* ── Enterprise Header ── */}
                <header className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
                    <div className="flex flex-col gap-1">
                        <h1 className="text-[32px] font-black text-white leading-tight tracking-tight">Intelligence Feed</h1>
                        <p className="text-[14px] font-medium text-[#A0A0A0] uppercase tracking-widest opacity-80">Operational Awareness & System Alerts</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#444] group-focus-within:text-[#3B82F6] transition-colors" size={16} />
                            <input
                                type="text"
                                placeholder="Filter intel..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-[#111111] border border-[#222222] rounded-xl pl-12 pr-6 py-3 text-[13px] font-medium text-white placeholder:text-[#333] focus:border-[#3B82F6]/40 focus:bg-[#0B0B0B] outline-none transition-all w-[300px]"
                            />
                        </div>
                        <div className="w-px h-10 bg-[#222222] mx-2" />
                        <button
                            onClick={handleBulkMarkAsRead}
                            disabled={selectedIds.length === 0}
                            className="flex items-center gap-3 px-6 py-3 bg-[#111111] border border-[#222222] text-[#A0A0A0] rounded-xl font-black text-[11px] uppercase tracking-widest hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                            <Check size={16} /> Mark Selection Read
                        </button>
                    </div>
                </header>

                {/* ── KPI Stream ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {[
                        { label: 'Unread Intel', val: unreadCount, icon: Inbox, color: '#3B82F6' },
                        { label: 'Critical Threats', val: criticalCount, icon: Shield, color: '#EF4444' },
                        { label: 'Action Required', val: pendingAckCount, icon: Activity, color: '#3B82F6' },
                        { label: 'Total Logs', val: totalCount, icon: Bell, color: '#A0A0A0' }
                    ].map((stat, i) => {
                        const Icon = stat.icon;
                        return (
                            <div key={i} className="bg-[#111111] border border-[#222222] rounded-2xl p-6 flex items-center justify-between group hover:border-[#3B82F6]/30 transition-all shadow-xl">
                                <div>
                                    <div className="text-[10px] font-black text-[#555] uppercase tracking-[0.25em] mb-1">{stat.label}</div>
                                    <div className="text-3xl font-black text-white tracking-tighter group-hover:text-[#3B82F6] transition-colors">{stat.val}</div>
                                </div>
                                <div className="w-14 h-14 rounded-2xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center group-hover:bg-[#3B82F6]/5 transition-all">
                                    <Icon size={24} style={{ color: stat.color }} />
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10">

                    {/* ── Filters Sidebar ── */}
                    <aside className="space-y-10">
                        <div className="bg-[#111111] border border-[#222222] rounded-3xl p-8 shadow-2xl">
                            <div className="flex items-center gap-3 mb-8 border-b border-[#222222] pb-6">
                                <Filter size={18} className="text-[#3B82F6]" />
                                <h3 className="text-[11px] font-black text-white uppercase tracking-[0.3em]">Protocol Filters</h3>
                            </div>

                            <div className="space-y-8">
                                <div>
                                    <h4 className="text-[9px] font-black text-[#444] uppercase tracking-[0.2em] mb-4">Category</h4>
                                    <div className="space-y-2">
                                        {['all', 'inventory', 'risk', 'revenue', 'system'].map(cat => (
                                            <button
                                                key={cat}
                                                onClick={() => setFilter({ ...filter, category: cat })}
                                                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-[11px] font-black uppercase tracking-widest transition-all ${filter.category === cat ? 'bg-[#3B82F6]/10 border-[#3B82F6]/40 text-[#3B82F6] shadow-[0_0_20px_rgba(59,130,246,0.1)]' : 'bg-transparent border-transparent text-[#555] hover:text-[#A0A0A0] hover:bg-[#151515]'}`}
                                            >
                                                {cat}
                                                {filter.category === cat && <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-[9px] font-black text-[#444] uppercase tracking-[0.2em] mb-4">Priority Spectrum</h4>
                                    <div className="space-y-2">
                                        {['all', 'critical', 'high', 'medium', 'low'].map(prio => (
                                            <button
                                                key={prio}
                                                onClick={() => setFilter({ ...filter, priority: prio })}
                                                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-[11px] font-black uppercase tracking-widest transition-all ${filter.priority === prio ? 'bg-[#3B82F6]/10 border-[#3B82F6]/40 text-[#3B82F6]' : 'bg-transparent border-transparent text-[#555] hover:text-[#A0A0A0] hover:bg-[#151515]'}`}
                                            >
                                                {prio}
                                                {filter.priority === prio && <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-[#222222]">
                                    <button
                                        onClick={() => setFilter({ ...filter, unread_only: !filter.unread_only })}
                                        className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border text-[11px] font-black uppercase tracking-widest transition-all ${filter.unread_only ? 'bg-[#3B82F6] text-[#0B0B0B]' : 'bg-[#0B0B0B] border-[#222222] text-[#A0A0A0] hover:border-[#3B82F6]/30'}`}
                                    >
                                        Unread Only
                                        {filter.unread_only ? <Check size={14} /> : <Eye size={14} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="p-8 bg-[#3B82F6]/5 border border-[#3B82F6]/10 rounded-3xl relative overflow-hidden group">
                            <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform duration-700">
                                <AlertCircle size={120} className="text-[#3B82F6]" />
                            </div>
                            <h4 className="text-[11px] font-black text-[#3B82F6] uppercase tracking-widest mb-3">Security Advisory</h4>
                            <p className="text-[12px] font-medium text-[#A0A0A0] leading-relaxed italic">All system transmissions are encrypted with RSA-4096. Acknowledge critical threats immediately.</p>
                        </div>
                    </aside>

                    {/* ── Intelligence Ledger ── */}
                    <main className="bg-[#111111] border border-[#222222] rounded-[32px] overflow-hidden shadow-2xl">
                        <div className="px-10 py-8 border-b border-[#222222] bg-[#151515]/50 flex items-center justify-between sticky top-0 z-20 backdrop-blur-md">
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.length === notifications.length && notifications.length > 0}
                                        onChange={handleSelectAll}
                                        className="w-5 h-5 rounded-[6px] bg-[#0B0B0B] border-[#222222] text-[#3B82F6] focus:ring-offset-0 focus:ring-0 checked:bg-[#3B82F6] appearance-none flex items-center justify-center relative after:content-['✓'] after:hidden checked:after:block after:text-[#0B0B0B] after:text-[12px] after:font-black transition-all cursor-pointer"
                                    />
                                    <span className="text-[11px] font-black text-[#555] uppercase tracking-widest ml-3">Batch Select</span>
                                </div>
                                <div className="w-px h-6 bg-[#222222]" />
                                <span className="text-[11px] font-black text-white uppercase tracking-widest">{filteredNotifications.length} Results Found</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button className="p-2.5 text-[#444] hover:text-[#3B82F6] transition-all"><MoreHorizontal size={20} /></button>
                            </div>
                        </div>

                        <div className="divide-y divide-[#222222]/50">
                            {filteredNotifications.length === 0 ? (
                                <div className="py-40 flex flex-col items-center justify-center gap-6 text-center px-12">
                                    <div className="w-24 h-24 bg-[#0B0B0B] border border-[#222222] rounded-[32px] flex items-center justify-center text-[#222] shadow-inner">
                                        <Inbox size={48} />
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-[14px] font-black text-white uppercase tracking-[0.2em]">Archive Empty</p>
                                        <p className="text-[12px] font-medium text-[#444] max-w-xs">No intelligence data matches your current protocol parameters.</p>
                                    </div>
                                    <button
                                        onClick={() => { setFilter({ category: 'all', priority: 'all', unread_only: false }); setSearchTerm(''); }}
                                        className="px-8 py-3 bg-[#111111] border border-[#222222] text-[#3B82F6] rounded-xl text-[11px] font-black uppercase tracking-widest hover:border-[#3B82F6]/30 transition-all"
                                    >
                                        Reset Protocol
                                    </button>
                                </div>
                            ) : (
                                filteredNotifications.map(notification => {
                                    const CategoryIcon = getCategoryIcon(notification.category);
                                    const prioColor = getPriorityColor(notification.priority);
                                    const isUnread = !notification.read_at;

                                    return (
                                        <div
                                            key={notification.notification_id}
                                            className={`p-10 flex flex-col sm:flex-row gap-10 hover:bg-[#3B82F6]/[0.02] transition-all relative group selection:bg-[#3B82F6]/50 ${isUnread ? 'bg-[#3B82F6]/[0.01]' : ''}`}
                                        >
                                            {isUnread && <div className="absolute top-0 left-0 w-1 h-full bg-[#3B82F6] shadow-[0_0_20px_rgba(59,130,246,0.5)]" />}

                                            <div className="flex sm:flex-col items-center gap-6">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedIds.includes(notification.notification_id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) setSelectedIds([...selectedIds, notification.notification_id]);
                                                        else setSelectedIds(selectedIds.filter(id => id !== notification.notification_id));
                                                    }}
                                                    className="w-5 h-5 rounded-[6px] bg-[#0B0B0B] border-[#222222] appearance-none flex items-center justify-center relative after:content-['✓'] after:hidden checked:after:block after:text-[#0B0B0B] after:text-[12px] after:font-black border-[2px] checked:bg-[#3B82F6] checked:border-[#3B82F6] transition-all cursor-pointer box-border"
                                                />
                                                <div
                                                    className="w-14 h-14 rounded-2xl bg-[#0B0B0B] border-[2.5px] flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform"
                                                    style={{ borderColor: `${prioColor}40`, color: prioColor }}
                                                >
                                                    <CategoryIcon size={24} />
                                                </div>
                                            </div>

                                            <div className="flex-1 space-y-4">
                                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                    <div>
                                                        <div className="flex items-center gap-4 mb-2">
                                                            <h3 className={`text-[17px] font-black tracking-tight ${isUnread ? 'text-white' : 'text-[#888]'}`}>{notification.title}</h3>
                                                            <div
                                                                className="px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border"
                                                                style={{ borderColor: `${prioColor}30`, backgroundColor: `${prioColor}10`, color: prioColor }}
                                                            >
                                                                {notification.priority}
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-3 text-[10px] font-black text-[#444] uppercase tracking-widest">
                                                            <Clock size={12} />
                                                            <span>Transmission {new Date(notification.created_at).toLocaleString()}</span>
                                                            <span className="opacity-30">|</span>
                                                            <span className="text-[#666]">{notification.category || 'SYSTEM'} CHANNEL</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        {!notification.read_at && (
                                                            <button
                                                                onClick={() => markAsRead(notification.notification_id)}
                                                                className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#A0A0A0] hover:text-[#3B82F6] hover:border-[#3B82F6]/40 transition-all shadow-lg"
                                                                title="Mark Read"
                                                            >
                                                                <Check size={18} />
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => archiveNotification(notification.notification_id)}
                                                            className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#A0A0A0] hover:text-[#EF4444] hover:border-[#EF4444]/40 transition-all shadow-lg"
                                                            title="Archive"
                                                        >
                                                            <Archive size={18} />
                                                        </button>
                                                    </div>
                                                </div>

                                                <p className={`text-[14px] leading-relaxed max-w-4xl font-medium ${isUnread ? 'text-[#AAA]' : 'text-[#555]'}`}>
                                                    {notification.message}
                                                </p>

                                                <div className="pt-4 flex flex-wrap items-center gap-4">
                                                    {!notification.acknowledged_at && notification.priority !== 'low' && (
                                                        <button
                                                            onClick={() => acknowledgeNotification(notification.notification_id)}
                                                            className="px-8 py-3 bg-[#3B82F6] text-[#0B0B0B] rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-[0_10px_30px_rgba(59,130,246,0.15)] hover:shadow-[0_15px_40px_rgba(59,130,246,0.3)] hover:-translate-y-0.5 transition-all"
                                                        >
                                                            Acknowledge Pulse
                                                        </button>
                                                    )}
                                                    {notification.acknowledged_at && (
                                                        <div className="flex items-center gap-2 px-4 py-2.5 bg-[#4ADE80]/5 border border-[#4ADE80]/20 rounded-xl text-[#4ADE80] text-[10px] font-black uppercase tracking-widest">
                                                            <CheckCircle2 size={14} /> Ack Validated
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {filteredNotifications.length > 0 && (
                            <div className="p-8 bg-[#0B0B0B]/30 flex items-center justify-center gap-4 border-t border-[#222222]">
                                <p className="text-[10px] font-black text-[#444] uppercase tracking-[0.3em]">End of Transmission Ledger</p>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}
