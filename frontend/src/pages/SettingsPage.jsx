import React from 'react';
import { Settings as SettingsIcon, Shield, Sliders, Zap, Lock } from 'lucide-react';

export default function SettingsPage() {
    return (
        <div className="space-y-10 font-['Poppins'] animate-in fade-in duration-700">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/[0.05]">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6]">
                        <SettingsIcon size={24} />
                    </div>
                    <div>
                        <h1 className="text-[28px] font-semibold text-white mb-1">System Architecture</h1>
                        <p className="text-[14px] text-[#A0A0A0]">Configure core operational parameters and secure protocols</p>
                    </div>
                </div>
            </header>

            <div className="h-[500px] flex flex-col items-center justify-center text-center space-y-6 bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] shadow-xl overflow-hidden relative">
                <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(#3B82F6 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

                <div className="w-20 h-20 rounded-2xl bg-[#0F0F0F] border border-white/5 flex items-center justify-center text-[#3B82F6] shadow-inner relative z-10">
                    <Lock size={32} />
                </div>
                <div className="space-y-2 relative z-10">
                    <h2 className="text-[20px] font-semibold text-white uppercase tracking-widest">Security Override Active</h2>
                    <p className="text-[14px] text-[#444] font-medium max-w-sm mx-auto italic">Direct access to core system configuration is restricted during current redesign epoch.</p>
                </div>

                <div className="grid grid-cols-3 gap-8 pt-8 relative z-10">
                    {[Shield, Sliders, Zap].map((Icon, i) => (
                        <div key={i} className="w-12 h-12 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-[#222]">
                            <Icon size={20} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
