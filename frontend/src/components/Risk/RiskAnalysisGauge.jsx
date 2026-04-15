import React from 'react';
import { motion } from 'framer-motion';

const RiskAnalysisGauge = ({ score }) => {
    // 0-3 Green, 3-6 Yellow, 6-8 Orange, 8-10 Red
    const segments = [
        { color: '#22C55E', range: [0, 3] },
        { color: '#3B82F6', range: [3, 6] },
        { color: '#3B82F6', range: [6, 8] },
        { color: '#EF4444', range: [8, 10] }
    ];

    const getStatus = (val) => {
        if (val >= 8) return { label: 'CRITICAL RISK', color: '#EF4444' };
        if (val >= 6) return { label: 'HIGH RISK', color: '#3B82F6' };
        if (val >= 3) return { label: 'MEDIUM RISK', color: '#3B82F6' };
        return { label: 'LOW RISK', color: '#22C55E' };
    };

    const status = getStatus(score);

    // Convert 0-10 score to degrees (-90 to 90 for semi-circle)
    const rotation = (score / 10) * 180 - 90;

    return (
        <div className="flex flex-col items-center justify-center p-6">
            <div className="relative w-64 h-32 overflow-hidden">
                <svg viewBox="0 0 100 50" className="w-full h-full">
                    {/* Background Segments */}
                    <path d="M 10 50 A 40 40 0 0 1 30 15.4" fill="none" stroke="#22C55E" strokeWidth="12" strokeOpacity="0.2" />
                    <path d="M 33 13.5 A 40 40 0 0 1 50 10" fill="none" stroke="#3B82F6" strokeWidth="12" strokeOpacity="0.2" />
                    <path d="M 50 10 A 40 40 0 0 1 67 13.5" fill="none" stroke="#3B82F6" strokeWidth="12" strokeOpacity="0.2" />
                    <path d="M 70 15.4 A 40 40 0 0 1 90 50" fill="none" stroke="#EF4444" strokeWidth="12" strokeOpacity="0.2" />

                    {/* Active Segments Highlight */}
                    {score > 0 && (
                        <path
                            d="M 10 50 A 40 40 0 0 1 30 15.4"
                            fill="none" stroke="#22C55E" strokeWidth="12"
                            strokeDasharray="100"
                            strokeDashoffset={score >= 3 ? 0 : 100 - (Math.min(score, 3) / 3 * 100)}
                            className="transition-all duration-1000"
                        />
                    )}
                    {score > 3 && (
                        <path
                            d="M 33 13.5 A 40 40 0 0 1 50 10"
                            fill="none" stroke="#3B82F6" strokeWidth="12"
                            strokeDasharray="100"
                            strokeDashoffset={score >= 6 ? 0 : 100 - ((Math.min(score, 6) - 3) / 3 * 100)}
                            className="transition-all duration-1000"
                        />
                    )}
                    {score > 6 && (
                        <path
                            d="M 50 10 A 40 40 0 0 1 67 13.5"
                            fill="none" stroke="#3B82F6" strokeWidth="12"
                            strokeDasharray="100"
                            strokeDashoffset={score >= 8 ? 0 : 100 - ((Math.min(score, 8) - 6) / 2 * 100)}
                            className="transition-all duration-1000"
                        />
                    )}
                    {score > 8 && (
                        <path
                            d="M 70 15.4 A 40 40 0 0 1 90 50"
                            fill="none" stroke="#EF4444" strokeWidth="12"
                            strokeDasharray="100"
                            strokeDashoffset={100 - ((score - 8) / 2 * 100)}
                            className="transition-all duration-1000"
                        />
                    )}
                </svg>

                {/* Needle */}
                <motion.div
                    className="absolute bottom-0 left-1/2 w-1 h-32 bg-white origin-bottom rounded-full"
                    style={{ x: '-50%' }}
                    animate={{ rotate: rotation }}
                    transition={{ type: 'spring', stiffness: 50 }}
                />

                {/* Center point */}
                <div className="absolute bottom-0 left-1/2 w-4 h-4 bg-[#121212] border-2 border-white rounded-full -translate-x-1/2 translate-y-1/2 z-10" />
            </div>

            <div className="mt-8 text-center">
                <div className="flex items-baseline justify-center gap-2">
                    <span className="text-4xl font-black text-white">{score.toFixed(1)}</span>
                    <span className="text-sm font-bold text-[#444] tracking-tighter">/ 10</span>
                </div>
                <p className={`text-[12px] font-black tracking-[0.3em] mt-1 text-[${status.color}]`} style={{ color: status.color }}>
                    {status.label}
                </p>
            </div>

            <div className="mt-8 grid grid-cols-4 gap-4 w-full">
                {segments.map((s, i) => (
                    <div key={i} className="flex flex-col items-center">
                        <div className="w-full h-1 rounded-full mb-1 opacity-20" style={{ backgroundColor: s.color }} />
                        <span className="text-[9px] font-bold text-[#444] whitespace-nowrap">
                            {s.range[0]}-{s.range[1]} {['Low', 'Med', 'High', 'Crit'][i]}
                        </span>
                    </div>
                ))}
            </div>

            <p className="mt-10 text-[10px] font-bold text-[#333] uppercase tracking-[0.2em] italic border-t border-[#222] pt-4 w-full text-center">
                Automated Risk Assessment
            </p>
        </div>
    );
};

export default RiskAnalysisGauge;
