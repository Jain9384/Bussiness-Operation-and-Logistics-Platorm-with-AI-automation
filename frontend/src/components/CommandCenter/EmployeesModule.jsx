import React from 'react';
import { Users, UserCheck, MapPin, Navigation, Navigation2, Clock, ShieldCheck, Activity, ChevronRight, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export const EmployeesModule = ({ employees, riskEngine }) => {
    // Map weather risk directly to employee safety
    const isWeatherRisk = riskEngine?.weather?.riskLevel === 'HIGH' || riskEngine?.weather?.riskLevel === 'CRITICAL';

    return (
        <div className={`h-full bg-[#0B0B0B]/40 flex flex-col overflow-hidden`}>
            {/* Header Data Strip */}
            <div className="px-8 py-4 bg-[#0B0B0B] border-b border-white/[0.03] flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <span className="text-[10px] font-black text-[#333] uppercase tracking-[0.2em] italic">Network Link Pulse</span>
                </div>
                <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest font-mono lowercase bg-emerald-500/5 px-3 py-1 rounded-lg border border-emerald-500/10 italic">
                    {employees?.length || 0} Nodes Active
                </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-8 custom-scrollbar space-y-6">
                {/* Weather Overlay/Context */}
                {isWeatherRisk && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-blue-500/5 border border-blue-500/20 rounded-[24px] p-6 relative overflow-hidden group/weather"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-500/[0.05] to-transparent pointer-events-none" />
                        <div className="flex items-center gap-4 mb-3 relative z-10">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shadow-lg">
                                <Zap size={16} />
                            </div>
                            <span className="text-[11px] font-black text-white uppercase tracking-[0.2em]">Safety Advisory Active</span>
                        </div>
                        <p className="text-[11px] font-medium text-blue-300/90 leading-relaxed italic relative z-10">
                            {riskEngine.weather.alert || riskEngine.weather.condition}. Deployment algorithms verify safety bounds.
                        </p>
                    </motion.div>
                )}

                {employees && employees.length > 0 ? (
                    <div className="space-y-4">
                        {employees.slice(0, 10).map((emp, idx) => (
                            <motion.div
                                key={emp.id || idx}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="bg-[#111111]/80 border border-white/5 rounded-[24px] p-5 hover:border-[#3B82F6]/30 transition-all group relative overflow-hidden active:scale-[0.98]"
                            >
                                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-white/[0.01] to-transparent pointer-events-none" />

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-5">
                                        <div className="relative shrink-0">
                                            <div className="w-12 h-12 rounded-2xl bg-[#0B0B0B] border border-white/5 flex items-center justify-center text-[14px] font-black text-[#3B82F6] group-hover:border-[#3B82F6]/40 transition-all shadow-xl rotate-0 group-hover:rotate-6">
                                                {emp.first_name?.charAt(0) || 'D'}{emp.last_name?.charAt(0) || ''}
                                            </div>
                                            <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-[3px] border-[#111] ${isWeatherRisk ? 'bg-blue-500 animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.5)]' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`} />
                                        </div>
                                        <div className="space-y-1">
                                            <div className="text-[14px] font-black text-white tracking-tighter uppercase italic group-hover:text-[#3B82F6] transition-colors">{emp.first_name} {emp.last_name}</div>
                                            <div className="flex items-center gap-2 text-[9px] font-black text-[#333] uppercase tracking-widest italic font-mono lowercase">
                                                <Navigation size={10} className="text-[#222]" />
                                                Active Deployment Hub
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-right space-y-2">
                                        {isWeatherRisk ? (
                                            <div className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400 text-[9px] font-black uppercase tracking-widest italic shadow-lg">
                                                REROUTED
                                            </div>
                                        ) : (
                                            <div className="px-3 py-1 bg-[#0B0B0B] border border-white/5 rounded-lg text-[#444] text-[9px] font-black uppercase tracking-widest italic group-hover:text-emerald-500 transition-colors">
                                                ETA 14m
                                            </div>
                                        )}
                                        <ChevronRight size={14} className="text-[#111] group-hover:text-[#3B82F6] group-hover:translate-x-1 transition-all ml-auto" />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center py-20 opacity-20">
                        <Users size={48} className="mb-6" />
                        <span className="text-[11px] font-black uppercase tracking-[0.4em]">Grid Empty</span>
                    </div>
                )}
            </div>
        </div>
    );
};
