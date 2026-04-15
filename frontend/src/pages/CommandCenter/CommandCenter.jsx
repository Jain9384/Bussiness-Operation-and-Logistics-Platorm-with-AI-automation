import React, { useState, useEffect } from 'react';
import { commandCenterApi } from '../../services/commandCenterApi';
import { RiskTicker } from '../../components/CommandCenter/RiskTicker';
import { OrdersModule } from '../../components/CommandCenter/OrdersModule';
import { InventoryModule } from '../../components/CommandCenter/InventoryModule';
import { EmployeesModule } from '../../components/CommandCenter/EmployeesModule';
import { AIInsightsPanel } from '../../components/CommandCenter/AIInsightsPanel';
import {
    Globe, Terminal, Activity, RefreshCw,
    ShieldAlert, Zap, Layers, Users, Command,
    MoreHorizontal, ChevronRight, Sparkles
} from 'lucide-react';

export default function CommandCenter() {
    const [state, setState] = useState({
        orders: [],
        inventoryAlerts: [],
        employees: [],
        riskState: null
    });
    const [loading, setLoading] = useState(true);
    const [alerts, setAlerts] = useState([]);

    useEffect(() => {
        const loadInitialState = async () => {
            try {
                const res = await commandCenterApi.getInitialState();
                if (res.success) {
                    setState({
                        orders: res.data.orders,
                        inventoryAlerts: res.data.inventoryAlerts,
                        employees: res.data.employees,
                        riskState: res.data.riskState
                    });
                }
            } catch (err) {
                console.error("Failed to load command center state", err);
            } finally {
                setLoading(false);
            }
        };

        loadInitialState();
        const interval = setInterval(() => {
            loadInitialState();
        }, 30000); // reduced to 30s since we have real-time sockets now

        // Import io dynamically or assume it's available via window if not imported
        import('socket.io-client').then(({ default: io }) => {
            const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5002', {
                transports: ['websocket'],
                upgrade: false
            });

            socket.on('order_created', (newOrder) => {
                setState(prev => ({
                    ...prev,
                    orders: [newOrder, ...prev.orders.filter(o => o.order_id !== newOrder.order_id)].slice(0, 50)
                }));
            });

            socket.on('order_updated', ({ order_id, status }) => {
                setState(prev => ({
                    ...prev,
                    orders: prev.orders.map(o => (o.order_id === order_id) ? { ...o, status } : o)
                }));
            });

            return () => socket.disconnect();
        });

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const newAlerts = [];
        const risk = state.riskState;

        if (risk && risk.synthesis && risk.synthesis.alertLevel !== 'NOMINAL') {
            if (risk.traffic?.incident) {
                newAlerts.push({ message: `TRAFFIC: ${risk.traffic.incident} delaying orders.`, severity: risk.traffic.riskLevel.toLowerCase() });
            }
            if (risk.weather?.alert) {
                newAlerts.push({ message: `WEATHER: ${risk.weather.alert}`, severity: risk.weather.riskLevel.toLowerCase() });
            }
            if (risk.economic?.description) {
                newAlerts.push({ message: `MARKET: ${risk.economic.countries.join(',')} volatility detected.`, severity: risk.economic.riskLevel.toLowerCase() });
            }
        }

        if (newAlerts.length === 0) {
            newAlerts.push({ message: "SYSTEM NOMINAL: All external telemetry metrics within expected bounds.", severity: "info" });
        }

        setAlerts(newAlerts);
    }, [state.riskState]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0B0B0B] flex flex-col items-center justify-center gap-6">
                <div className="relative">
                    <div className="w-20 h-20 rounded-3xl border-2 border-[#3B82F6]/20 animate-spin transition-all duration-[3000ms]" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Globe className="text-[#3B82F6] animate-pulse" size={32} />
                    </div>
                </div>
                <div className="flex flex-col items-center gap-2">
                    <p className="text-[11px] font-black text-white uppercase tracking-[0.4em]">Establishing Uplink</p>
                    <p className="text-[10px] font-black text-[#444] uppercase tracking-[0.2em]">Synchronizing Operations Grid...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-20 overflow-hidden flex flex-col">

            {/* ── Real-time Event Bus Ticker ── */}
            <div className="relative z-50">
                <RiskTicker alerts={alerts} />
            </div>

            <div className="flex-1 max-w-[1600px] w-full mx-auto px-10 pt-16 overflow-y-auto custom-scrollbar">

                {/* ── Enterprise Header ── */}
                <header className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 flex items-center justify-center shadow-xl relative overflow-hidden group">
                                <Globe size={24} className="text-[#3B82F6] relative z-10 group-hover:rotate-180 transition-transform duration-1000" />
                                <div className="absolute inset-0 bg-[#3B82F6]/5 animate-pulse" />
                            </div>
                            <div className="h-px w-12 bg-[#222222]" />
                            <span className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em]">Operations Command Center</span>
                        </div>
                        <h1 className="text-[42px] font-black text-white leading-tight tracking-tighter">Unified Operations Hub</h1>
                        <p className="text-[14px] font-medium text-[#666] max-w-xl leading-relaxed italic">Live synchronization of internal logistics modules driven by high-fidelity external telemetry and AI synthesis.</p>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="bg-[#111111] border border-[#222222] rounded-2xl p-4 pr-10 flex items-center gap-6 shadow-2xl relative overflow-hidden group">
                            <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6]">
                                <Terminal size={18} />
                            </div>
                            <div>
                                <div className="text-[9px] font-black text-[#444] uppercase tracking-widest leading-none mb-1">Grid Status</div>
                                <div className="text-[13px] font-black text-[#4ADE80] tracking-widest uppercase">Operational</div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* ── Unified Modules Grid ── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    <div className="bg-[#111111] border border-[#222222] rounded-[40px] p-2 overflow-hidden shadow-2xl group transition-all hover:border-[#3B82F6]/40 hover:-translate-y-1">
                        <div className="px-8 py-6 border-b border-[#222222] flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Zap size={16} className="text-[#3B82F6]" />
                                <h3 className="text-[11px] font-black text-white uppercase tracking-[0.2em]">Orders Stream</h3>
                            </div>
                            <button className="p-1.5 text-[#333] hover:text-[#3B82F6] transition-colors"><MoreHorizontal size={16} /></button>
                        </div>
                        <div className="h-[400px] overflow-hidden">
                            <OrdersModule orders={state.orders} riskEngine={state.riskState} />
                        </div>
                    </div>

                    <div className="bg-[#111111] border border-[#222222] rounded-[40px] p-2 overflow-hidden shadow-2xl group transition-all hover:border-[#3B82F6]/40 hover:-translate-y-1">
                        <div className="px-8 py-6 border-b border-[#222222] flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Layers size={16} className="text-[#60A5FA]" />
                                <h3 className="text-[11px] font-black text-white uppercase tracking-[0.2em]">Inventory Integrity</h3>
                            </div>
                            <button className="p-1.5 text-[#333] hover:text-[#3B82F6] transition-colors"><MoreHorizontal size={16} /></button>
                        </div>
                        <div className="h-[400px] overflow-hidden">
                            <InventoryModule inventory={state.inventoryAlerts} riskEngine={state.riskState} />
                        </div>
                    </div>

                    <div className="bg-[#111111] border border-[#222222] rounded-[40px] p-2 overflow-hidden shadow-2xl group transition-all hover:border-[#3B82F6]/40 hover:-translate-y-1">
                        <div className="px-8 py-6 border-b border-[#222222] flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Users size={16} className="text-[#3B82F6]" />
                                <h3 className="text-[11px] font-black text-white uppercase tracking-[0.2em]">Personnel Grid</h3>
                            </div>
                            <button className="p-1.5 text-[#333] hover:text-[#3B82F6] transition-colors"><MoreHorizontal size={16} /></button>
                        </div>
                        <div className="h-[400px] overflow-hidden">
                            <EmployeesModule employees={state.employees} riskEngine={state.riskState} />
                        </div>
                    </div>
                </div>

                {/* ── Real-time AI Operations Report ── */}
                <div className="bg-[#111111] border border-[#222222] rounded-[48px] p-10 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Sparkles size={120} className="text-[#3B82F6]" />
                    </div>
                    <div className="flex items-center gap-4 mb-10 relative z-10">
                        <div className="w-12 h-12 rounded-2xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#3B82F6] shadow-inner animate-pulse">
                            <Activity size={24} />
                        </div>
                        <div>
                            <h3 className="text-[13px] font-black text-white uppercase tracking-[0.3em]">AI Intelligence Synthesis</h3>
                            <p className="text-[11px] font-black text-[#444] uppercase tracking-widest mt-1">Global Operational Audit</p>
                        </div>
                    </div>

                    <div className="relative z-10 bg-[#0B0B0B]/50 rounded-[32px] p-6 shadow-inner border border-white/5">
                        <AIInsightsPanel riskEngine={state.riskState} />
                    </div>

                    <div className="mt-10 flex items-center justify-between relative z-10 opacity-40 group-hover:opacity-100 transition-opacity duration-700">
                        <div className="flex items-center gap-4">
                            <Command size={18} className="text-[#3B82F6]" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-[#444]">Neural decision support active</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-[#3B82F6]">Real-time Calibration Optimal</span>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #222; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3B82F6; }
            `}</style>
        </div>
    );
}
