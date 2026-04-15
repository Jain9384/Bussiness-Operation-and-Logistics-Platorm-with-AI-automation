import React, { useState, useEffect } from 'react';
import { Activity, Bell, Clock, Filter, Search, ShieldAlert, CheckCircle2, AlertTriangle, ChevronRight, Terminal, Zap, Info } from 'lucide-react';

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  // Mock data for initial design - in a real app, this would come from an API/WebSocket
  useEffect(() => {
    const mockEvents = [
      { id: 1, type: 'TRANSIT_ALERT', severity: 'HIGH', message: 'Vehicle V-402 deviated from planned route in North Sector.', time: '2 mins ago', status: 'investigating', code: 'EV-4029' },
      { id: 2, type: 'AUTH_SUCCESS', severity: 'LOW', message: 'Strategic access granted to Agent ALPHA-9.', time: '15 mins ago', status: 'logged', code: 'EV-8821' },
      { id: 3, type: 'INVENTORY_LOW', severity: 'MEDIUM', message: 'Stock level for SKU-9002 (Lithium Units) below 15% threshold.', time: '42 mins ago', status: 'notified', code: 'EV-1120' },
      { id: 4, type: 'SYSTEM_SYNC', severity: 'LOW', message: 'Neural core synchronized with Global Logistics Grid.', time: '1 hour ago', status: 'completed', code: 'EV-0012' },
      { id: 5, type: 'CLIMATE_RISK', severity: 'HIGH', message: 'Severe storm front detected near Depot-2. Predictive rerouting initiated.', time: '2 hours ago', status: 'mitigating', code: 'EV-3391' },
      { id: 6, type: 'ORDER_FULFILLED', severity: 'LOW', message: 'Strategic Order ORD-2026-6062 successfully delivered.', time: '3 hours ago', status: 'completed', code: 'EV-9901' },
    ];

    setTimeout(() => {
      setEvents(mockEvents);
      setLoading(false);
    }, 800);
  }, []);

  const getSeverityStyle = (severity) => {
    switch (severity) {
      case 'HIGH': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'MEDIUM': return 'text-[#3B82F6] bg-[#3B82F6]/10 border-[#3B82F6]/20';
      case 'LOW': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      default: return 'text-[#666] bg-[#222] border-white/5';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'investigating': return <ShieldAlert size={14} />;
      case 'mitigating': return <Zap size={14} />;
      case 'completed': return <CheckCircle2 size={14} />;
      default: return <Info size={14} />;
    }
  };

  const filteredEvents = filter === 'all' ? events : events.filter(e => e.severity === filter.toUpperCase());

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white p-6 lg:p-10 space-y-12 pb-24">

      {/* ── Enterprise Header ── */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/20 flex items-center justify-center text-[#3B82F6] shadow-2xl">
              <Terminal size={24} />
            </div>
            <h1 className="text-[32px] font-black tracking-tighter text-white uppercase leading-none">Event <span className="text-[#3B82F6]">Ledger</span></h1>
          </div>
          <p className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em] ml-16">Real-Time Operational Audit Stream</p>
        </div>

        <div className="flex items-center gap-4 bg-[#111111] border border-[#222222] p-1.5 rounded-2xl shadow-2xl">
          {['all', 'high', 'medium', 'low'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === f
                ? 'bg-[#3B82F6] text-[#0B0B0B] shadow-lg'
                : 'text-[#444] hover:text-white'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </header>

      {/* ── Event Stream ── */}
      <main className="space-y-6">
        {loading ? (
          <div className="h-[500px] flex items-center justify-center bg-[#111111] border border-[#222222] rounded-[48px] shadow-2xl">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 border-2 border-[#3B82F6]/20 border-t-[#3B82F6] rounded-full animate-spin mx-auto" />
              <p className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.4em]">Decoding Signal Stream</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className="group bg-[#111111] border border-[#222222] rounded-[32px] p-8 hover:border-[#3B82F6]/30 transition-all shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center gap-8"
              >
                {/* Left Visual Indicator */}
                <div className={`shrink-0 w-16 h-16 rounded-2xl border flex items-center justify-center transition-all group-hover:scale-110 duration-500 ${getSeverityStyle(event.severity)}`}>
                  <Activity size={28} />
                </div>

                {/* Content */}
                <div className="flex-1 space-y-2 text-center md:text-left">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                    <span className="text-[10px] font-black text-[#3B82F6] uppercase tracking-[0.2em]">{event.type}</span>
                    <span className="text-[#333]">•</span>
                    <span className="text-[9px] font-black text-[#555] uppercase tracking-widest">{event.code}</span>
                    <span className="text-[#333]">•</span>
                    <span className="text-[10px] font-medium text-[#444] flex items-center gap-1.5 italic">
                      <Clock size={12} /> {event.time}
                    </span>
                  </div>
                  <p className="text-[15px] font-bold text-white leading-relaxed tracking-tight max-w-3xl">
                    {event.message}
                  </p>
                </div>

                {/* Status Badge */}
                <div className="shrink-0 flex items-center gap-6">
                  <div className={`px-5 py-2 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] border flex items-center gap-2.5 ${getSeverityStyle(event.severity)}`}>
                    <div className="w-1.5 h-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor]" />
                    {event.severity}
                  </div>
                  <div className="px-5 py-2 bg-[#0B0B0B] border border-[#222222] rounded-2xl text-[9px] font-black text-[#444] uppercase tracking-[0.2em] flex items-center gap-2.5 group-hover:text-white transition-all">
                    {getStatusIcon(event.status)}
                    {event.status}
                  </div>
                  <button className="w-12 h-12 rounded-2xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#222] hover:text-[#3B82F6] hover:border-[#3B82F6]/30 transition-all shadow-xl group-hover:translate-x-1">
                    <ChevronRight size={20} />
                  </button>
                </div>

                {/* Background Accents */}
                <div className="absolute top-0 right-0 p-8 opacity-[0.02] text-[#3B82F6] pointer-events-none group-hover:opacity-[0.05] transition-opacity">
                  <Terminal size={100} />
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ── Footer Logic ── */}
      <footer className="bg-[#111111] border border-[#222222] rounded-[32px] p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10B981]" />
            <span className="text-[10px] font-black text-[#555] uppercase tracking-[0.2em]">Signal Integrity: Validated</span>
          </div>
          <div className="h-4 w-px bg-[#222]" />
          <div className="text-[10px] font-black text-[#555] uppercase tracking-[0.2em]">
            Sync Rate: 1.2ms | Encryption: AES-256
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="h-12 px-8 bg-[#0B0B0B] border border-[#222222] rounded-2xl text-[9px] font-black text-[#444] uppercase tracking-widest hover:text-white transition-all">
            Export Audit Log
          </button>
          <button className="h-12 px-8 bg-[#3B82F6] text-[#0B0B0B] rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:shadow-[0_10px_30px_rgba(59,130,246,0.3)] transition-all active:scale-95">
            Refresh Stream
          </button>
        </div>
      </footer>
    </div>
  );
}
