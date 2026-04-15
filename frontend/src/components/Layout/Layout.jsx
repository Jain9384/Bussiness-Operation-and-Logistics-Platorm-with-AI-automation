import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, Bell, Command } from 'lucide-react';
import Sidebar from './Sidebar';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const Layout = () => {
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const { currentUser } = useAuth();

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white font-sans overflow-x-hidden">
            <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#0B0B0B]/90 backdrop-blur-xl border-b border-white/[0.06] z-[60] flex items-center justify-between px-4">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsMobileSidebarOpen(true)}
                        className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-white hover:border-[#3B82F6]/30 transition-all active:scale-95"
                    >
                        <Menu size={20} />
                    </button>
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center p-1 overflow-hidden shadow-sm">
                            <img 
                                src="/logo.png" 
                                alt="Thangam Agency Icon" 
                                className="w-full h-full object-contain"
                            />
                        </div>
                        <span className="text-sm font-bold tracking-tight text-white flex flex-col">
                            <span>Thangam</span>
                            <span className="text-[#3B82F6] text-[8px] uppercase tracking-widest -mt-0.5">Agency</span>
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-[#A0A0A0] hover:text-[#3B82F6] transition-all">
                        <Bell size={16} />
                    </button>
                </div>
            </div>

            {/* ── Sidebar ── */}
            <Sidebar
                isOpen={isMobileSidebarOpen}
                onClose={() => setIsMobileSidebarOpen(false)}
            />

            {/* ── Mobile Overlay ── */}
            <AnimatePresence>
                {isMobileSidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[45] lg:hidden"
                        onClick={() => setIsMobileSidebarOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* ── Main Content Area ── */}
            <main className="lg:ml-[250px] min-h-screen relative">
                {/* Subtle Background Glow */}
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#3B82F6]/[0.01] blur-[150px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                {/* Page Content */}
                <div className="w-full p-6 lg:p-8 pt-20 lg:pt-8 pb-20 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                    >
                        <Outlet />
                    </motion.div>
                </div>
            </main>
        </div>
    );
};

export default Layout;
