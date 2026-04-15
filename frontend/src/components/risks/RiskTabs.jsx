import React from 'react';
import { LayoutGrid, Box, Truck, Users, Globe } from 'lucide-react';

export const RiskTabs = ({ activeTab, onTabChange }) => {
    const tabs = [
        { id: 'all', label: 'Full Spectrum', icon: LayoutGrid },
        { id: 'inventory', label: 'Depot Assets', icon: Box },
        { id: 'order', label: 'Strategic Orders', icon: Truck },
        { id: 'employee', label: 'Personnel Units', icon: Users },
        { id: 'supply_chain', label: 'Global Grid', icon: Globe }
    ];

    return (
        <div className="flex items-center gap-4 bg-[#111111] border border-[#222222] p-4 rounded-[32px] shadow-2xl overflow-x-auto no-scrollbar scroll-smooth">
            {tabs.map(tab => (
                <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={`
                        h-12 px-8 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-4 transition-all whitespace-nowrap
                        ${activeTab === tab.id
                            ? 'bg-[#3B82F6] text-[#0B0B0B] shadow-lg scale-105 z-10'
                            : 'bg-[#0B0B0B] border border-[#222222] text-[#444] hover:text-white hover:border-[#333] hover:shadow-xl'}
                    `}
                >
                    <tab.icon size={16} className={activeTab === tab.id ? 'opacity-100' : 'opacity-40'} />
                    {tab.label}
                </button>
            ))}
        </div>
    );
};
