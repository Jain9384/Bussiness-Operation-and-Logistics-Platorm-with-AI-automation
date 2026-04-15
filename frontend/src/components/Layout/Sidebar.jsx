import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    ShoppingCart,
    Layers,
    Truck,
    ShieldAlert,
    BarChart3,
    UserCircle2,
    Settings,
    Zap,
    X,
    Command,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';

const Sidebar = ({ isOpen, onClose }) => {
    const { currentUser } = useAuth();

    const navItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/dashboard/inventory', icon: Layers, label: 'Inventory' },
        { path: '/dashboard/orders', icon: ShoppingCart, label: 'Orders' },
        { path: '/dashboard/employees', icon: UserCircle2, label: 'Employees' },
        { path: '/dashboard/risks', icon: ShieldAlert, label: 'Risks' },
        { path: '/dashboard/ai-assistant', icon: Zap, label: 'AI Assistant' },
        { path: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
        { path: '/dashboard/logistics-data', icon: Truck, label: 'Logistics Data' },
        { path: '/dashboard/audit-logs', icon: Settings, label: 'Audit Logs' },
    ];

    return (
        <aside
            className={`fixed inset-y-0 left-0 z-50 w-[260px] bg-[#0A0A0A] border-r border-white/10 transition-transform duration-500 ease-out lg:translate-x-0 flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
            <div className="h-20 flex items-center justify-between px-6 border-b border-white/10 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-lg shadow-white/5 overflow-hidden p-1.5 shink-0">
                        <img 
                            src="/logo.png" 
                            alt="Thangam Agency" 
                            className="w-full h-full object-contain"
                        />
                    </div>
                    <div className="text-[19px] font-black tracking-tight leading-none flex flex-col">
                        <span className="text-white">Thangam</span>
                        <span className="text-[#3B82F6] text-[10px] tracking-[0.2em] font-bold uppercase mt-1">Agency</span>
                    </div>
                </div>

                {/* Mobile close */}
                <button
                    onClick={onClose}
                    className="lg:hidden w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-500 hover:text-white transition-colors"
                >
                    <X size={18} />
                </button>
            </div>

            {/* ── Navigation ── */}
            <nav className="flex-1 flex flex-col justify-evenly py-6 px-4 overflow-y-auto custom-scrollbar">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === '/dashboard'}
                            onClick={() => window.innerWidth < 1024 && onClose()}
                            className={({ isActive }) =>
                                `group flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 relative ${isActive
                                    ? 'bg-[#3B82F6] text-white font-bold shadow-[0_8px_25px_rgba(59,130,246,0.25)]'
                                    : 'text-gray-500 hover:text-white hover:bg-white/5'
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <Icon 
                                        size={20} 
                                        className={`transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-white' : 'text-inherit'}`} 
                                    />
                                    <span className="text-sm tracking-tight">
                                        {item.label}
                                    </span>

                                    {/* Active indicator bar */}
                                    {isActive && (
                                        <motion.div
                                            layoutId="sidebar-active-pill"
                                            className="absolute right-3 w-1.5 h-6 bg-white/20 rounded-full"
                                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                        />
                                    )}
                                </>
                            )}
                        </NavLink>
                    );
                })}
            </nav>

            {/* ── Bottom User Section ── */}
            <div className="shrink-0 p-5 border-t border-white/10 bg-[#0A0A0A]">
                <div className="flex items-center gap-4 px-3 py-3 rounded-2xl hover:bg-white/5 transition-all cursor-pointer group">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1E40AF] flex items-center justify-center text-white font-black text-sm shrink-0 shadow-lg group-hover:scale-105 transition-transform">
                        {currentUser?.name?.[0]?.toUpperCase() || 'A'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-white truncate leading-tight">
                            {currentUser?.name || currentUser?.email || 'Admin User'}
                        </p>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black mt-0.5">
                            {currentUser?.role || 'VIEWER'}
                        </p>
                    </div>
                    <div className="relative">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_#10B981]" />
                        <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping opacity-75" />
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
