import React, { useState } from 'react';
import { Calendar, ChevronDown, Clock, Filter, Zap, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DateRangeFilter = ({ value, onChange }) => {
    const [showCustom, setShowCustom] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const presets = [
        { label: 'Tactical Today', value: 'today' },
        { label: '7-Day Sector', value: '7d' },
        { label: '30-Day Grid', value: '30d' },
        { label: 'Seasonal Cycle', value: 'month' },
        { label: 'Custom Protocol', value: 'custom' }
    ];

    const handlePresetChange = (preset) => {
        setShowCustom(preset === 'custom');
        onChange({ ...value, preset });
        if (preset !== 'custom') setIsOpen(false);
    };

    const handleStartChange = (e) => onChange({ ...value, start: e.target.value });
    const handleEndChange = (e) => onChange({ ...value, end: e.target.value });

    return (
        <div className="relative inline-block text-left">
            <div className="flex items-center gap-4">
                <div className="bg-[#111111] border border-white/5 rounded-2xl p-1 flex items-center shadow-2xl relative group">
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="flex items-center gap-4 px-6 py-4 rounded-xl bg-[#0B0B0B] border border-white/5 hover:border-[#3B82F6]/30 transition-all group/btn"
                    >
                        <Calendar size={16} className="text-[#333] group-hover/btn:text-[#3B82F6] transition-colors" />
                        <span className="text-[11px] font-black text-white uppercase tracking-[0.2em] italic min-w-[120px] text-left">
                            {presets.find(p => p.value === value.preset)?.label || 'Temporal Range'}
                        </span>
                        <ChevronDown size={14} className={`text-[#222] transition-transform duration-500 ${isOpen ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                        {isOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                className="absolute top-full left-0 mt-4 w-64 bg-[#0B0B0B] border border-white/10 rounded-[28px] p-3 shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-4 opacity-[0.02] text-[#3B82F6] pointer-events-none">
                                    <Activity size={64} />
                                </div>
                                <div className="space-y-1 relative z-10">
                                    {presets.map(p => (
                                        <button
                                            key={p.value}
                                            onClick={() => handlePresetChange(p.value)}
                                            className={`w-full flex items-center justify-between px-5 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${value.preset === p.value ? 'bg-[#3B82F6] text-[#0B0B0B] shadow-xl' : 'text-[#444] hover:text-white hover:bg-white/[0.03]'}`}
                                        >
                                            {p.label}
                                            {value.preset === p.value && <Zap size={12} className="animate-pulse" />}
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <AnimatePresence>
                    {showCustom && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            className="flex items-center gap-4 bg-[#111111] border border-white/5 rounded-2xl px-6 py-4 shadow-2xl"
                        >
                            <input
                                type="date"
                                value={value.start || ''}
                                onChange={handleStartChange}
                                className="bg-transparent text-[10px] font-black text-white uppercase tracking-widest outline-none border-none cursor-pointer filter invert opacity-60 hover:opacity-100 transition-opacity"
                            />
                            <div className="h-px w-4 bg-[#222]" />
                            <input
                                type="date"
                                value={value.end || ''}
                                onChange={handleEndChange}
                                className="bg-transparent text-[10px] font-black text-white uppercase tracking-widest outline-none border-none cursor-pointer filter invert opacity-60 hover:opacity-100 transition-opacity"
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default DateRangeFilter;
