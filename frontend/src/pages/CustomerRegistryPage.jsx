import React from 'react';
import { Users, Search, Filter, ShieldCheck, Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CustomerRegistryPage() {
    return (
        <div className="space-y-10 font-['Poppins'] animate-in fade-in duration-700">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/[0.05]">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6]">
                        <Users size={24} />
                    </div>
                    <div>
                        <h1 className="text-[28px] font-semibold text-white mb-1">Customer Registry</h1>
                        <p className="text-[14px] text-[#A0A0A0]">Secure client profiles and transaction histories</p>
                    </div>
                </div>
            </header>

            <div className="h-[500px] flex flex-col items-center justify-center text-center space-y-6 bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] shadow-xl">
                <div className="w-20 h-20 rounded-full bg-[#3B82F6]/5 flex items-center justify-center text-[#3B82F6] border border-[#3B82F6]/10 relative">
                    <ShieldCheck size={40} />
                    <div className="absolute -top-1 -right-1">
                        <Star size={20} className="fill-[#3B82F6] text-[#3B82F6] animate-pulse" />
                    </div>
                </div>
                <div className="space-y-2">
                    <h2 className="text-[20px] font-semibold text-white uppercase tracking-widest">Protocol in Development</h2>
                    <p className="text-[14px] text-[#444] font-medium max-w-md mx-auto">The enterprise customer intelligence module is currently being integrated into the neural core.</p>
                </div>
                <div className="flex gap-4">
                    <div className="w-2 h-2 rounded-full bg-[#3B82F6] animate-bounce" style={{ animationDelay: '0s' }} />
                    <div className="w-2 h-2 rounded-full bg-[#3B82F6] animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <div className="w-2 h-2 rounded-full bg-[#3B82F6] animate-bounce" style={{ animationDelay: '0.4s' }} />
                </div>
            </div>
        </div>
    );
}
