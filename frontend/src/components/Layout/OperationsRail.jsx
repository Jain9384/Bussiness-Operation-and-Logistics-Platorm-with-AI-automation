import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Layers,
    ShoppingCart,
    Users,
    ShieldAlert,
    BarChart3,
    History,
    Settings,
    Hexagon,
    Target,
    Zap,
    Cpu,
    Command
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const OperationsRail = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const navItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Command Center', shortcut: '01' },
        { path: '/dashboard/orders', icon: ShoppingCart, label: 'Stream', shortcut: '02' },
        { path: '/dashboard/inventory', icon: Layers, label: 'Matrix', shortcut: '03' },
        { path: '/dashboard/risks', icon: ShieldAlert, label: 'Threats', shortcut: '04' },
        { path: '/dashboard/analytics', icon: BarChart3, label: 'Pulse', shortcut: '05' },
        { path: '/dashboard/employees', icon: Users, label: 'Personnel', shortcut: '06' },
        { path: '/dashboard/audit-logs', icon: History, label: 'Archives', shortcut: '07' },
    ];

    const bottomItems = [
        { path: '/settings', icon: Settings, label: 'Protocols' },
    ];

    const isActive = (path) => {
        if (path === '/dashboard') return location.pathname === '/dashboard';
        return location.pathname.startsWith(path);
    };

    return (
        <aside className="fixed left-0 top-0 bottom-0 w-[72px] bg-[#0B0B0B] border-r border-white/5 flex flex-col items-center z-[100] hidden lg:flex py-8 gap-12 group/rail">
            {/* Core Signifier */}
            <div className="relative group cursor-pointer hover:scale-110 transition-transform duration-700">
                <div className="w-12 h-12 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/20 flex items-center justify-center text-[#3B82F6] shadow-2xl overflow-hidden relative">
                    <Hexagon size={24} className="relative z-10 group-hover:rotate-90 transition-transform duration-1000" />
                    <div className="absolute inset-0 bg-gradient-to-br from-[#3B82F6]/20 to-transparent" />
                </div>
                <div className="absolute -right-1 -top-1 w-2.5 h-2.5 bg-[#3B82F6] border-2 border-[#0B0B0B] rounded-full shadow-[0_0_10px_#3B82F6] animate-pulse" />
            </div>

            {/* Navigation Array */}
            <nav className="flex-1 flex flex-col gap-3">
                {navItems.map((item, idx) => {
                    const active = isActive(item.path);
                    const Icon = item.icon;
                    return (
                        <div key={item.path} className="relative group/item px-3">
                            <button
                                onClick={() => navigate(item.path)}
                                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-500 relative ${active
                                        ? 'bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/30 shadow-xl'
                                        : 'text-[#444] hover:text-white hover:bg-white/[0.03] border border-transparent'
                                    }`}
                            >
                                <Icon size={20} className={active ? 'scale-110' : 'group-hover/item:scale-110'} />

                                {active && (
                                    <motion.div
                                        layoutId="rail-active"
                                        className="absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-[#3B82F6] rounded-r-full shadow-[0_0_15px_#3B82F6]"
                                    />
                                )}
                            </button>

                            {/* Tactical HUD Tooltip */}
                            <div className="absolute left-[80px] top-1/2 -translate-y-1/2 px-4 py-2 bg-[#111111] border border-white/10 rounded-xl opacity-0 scale-90 translate-x-3 pointer-events-none group-hover/item:opacity-100 group-hover/item:scale-100 group-hover/item:translate-x-0 transition-all duration-300 z-[110] shadow-2xl">
                                <div className="flex items-center gap-4 whitespace-nowrap">
                                    <span className="text-[10px] font-black text-white uppercase tracking-widest italic">{item.label}</span>
                                    <span className="text-[8px] font-black text-[#333] uppercase tracking-tighter font-mono bg-white/5 px-1.5 py-0.5 rounded-md">{item.shortcut}</span>
                                </div>
                                <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-[#111111] border-l border-b border-white/10 rotate-45" />
                            </div>
                        </div>
                    );
                })}
            </nav>

            {/* Support Protocols */}
            <div className="flex flex-col gap-6 items-center">
                <div className="w-10 h-px bg-white/[0.03]" />
                {bottomItems.map((item) => {
                    const active = isActive(item.path);
                    const Icon = item.icon;
                    return (
                        <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-500 ${active
                                    ? 'bg-blue-500/10 text-blue-500 border border-blue-500/30'
                                    : 'text-[#222] hover:text-white hover:bg-white/[0.03]'
                                }`}
                        >
                            <Icon size={20} />
                        </button>
                    );
                })}
                <div className="flex flex-col items-center gap-1 group/system cursor-pointer">
                    <Cpu size={14} className="text-[#111] group-hover/system:text-[#3B82F6] transition-colors" />
                    <span className="text-[7px] font-black text-[#111] uppercase tracking-[0.2em] group-hover/system:text-[#333]">GRID.OS</span>
                </div>
            </div>
        </aside>
    );
};

export default OperationsRail;
