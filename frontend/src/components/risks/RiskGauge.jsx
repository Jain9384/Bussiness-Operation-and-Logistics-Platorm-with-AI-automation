import React from 'react';
import { ShieldAlert, Activity, AlertTriangle } from 'lucide-react';

export const RiskGauge = ({ score }) => {
    // Score is 0 to 10. Map to 0 to 180 degrees.
    const normalizedScore = Math.min(Math.max(score, 0), 10);
    const rotation = (normalizedScore / 10) * 180 - 90; // -90 to 90

    // Determine color based on score
    let color = '#10B981'; // Green
    let label = 'NOMINAL';
    let labelColor = 'text-emerald-500';

    if (normalizedScore >= 8) {
        color = '#EF4444'; // Red
        label = 'CRITICAL';
        labelColor = 'text-red-500';
    } else if (normalizedScore >= 5) {
        color = '#3B82F6'; // Gold
        label = 'ELEVATED';
        labelColor = 'text-[#3B82F6]';
    }

    return (
        <div className="bg-[#111111] border border-[#222222] rounded-[48px] p-10 h-full flex flex-col items-center justify-between shadow-2xl group relative overflow-hidden">
            {/* Visual Background Accents */}
            <div className="absolute top-0 right-0 p-8 opacity-[0.02] text-[#3B82F6] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                <ShieldAlert size={150} />
            </div>

            <div className="w-full flex items-center justify-between mb-8 relative z-10">
                <div className="flex flex-col gap-1">
                    <h3 className="text-[10px] font-black text-[#555] uppercase tracking-[0.4em]">Risk Index</h3>
                    <div className="text-[14px] font-black text-white uppercase tracking-widest tracking-tighter">System Fidelity</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#444] group-hover:text-[#3B82F6] transition-all">
                    <Activity size={18} />
                </div>
            </div>

            <div className="relative w-64 h-32 overflow-hidden mb-8 group-hover:drop-shadow-[0_0_30px_rgba(59,130,246,0.1)] transition-all">
                {/* Background Arc */}
                <svg viewBox="0 0 100 50" className="w-full h-full overflow-visible">
                    <defs>
                        <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#10B981" stopOpacity="0.2" />
                            <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="#EF4444" stopOpacity="0.2" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M 10 50 A 40 40 0 0 1 90 50"
                        fill="none"
                        stroke="#222"
                        strokeWidth="10"
                        strokeLinecap="round"
                    />
                    <path
                        d="M 10 50 A 40 40 0 0 1 90 50"
                        fill="none"
                        stroke="url(#gaugeGradient)"
                        strokeWidth="10"
                        strokeLinecap="round"
                    />

                    {/* Foreground Arc Score Segment */}
                    <path
                        d="M 10 50 A 40 40 0 0 1 90 50"
                        fill="none"
                        stroke={color}
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray="125.6"
                        strokeDashoffset={125.6 - (125.6 * (normalizedScore / 10))}
                        className="transition-all duration-1000 ease-out"
                        style={{ filter: `drop-shadow(0 0 8px ${color}44)` }}
                    />
                </svg>

                {/* Needle */}
                <div
                    className="absolute bottom-0 left-1/2 w-1.5 h-24 bg-white origin-bottom rounded-full transition-transform duration-1000 ease-out z-10"
                    style={{
                        transform: `translateX(-50%) rotate(${rotation}deg)`,
                        marginBottom: '-4px',
                        boxShadow: '0 0 20px rgba(255,255,255,0.3)'
                    }}
                >
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rounded-full shadow-lg"></div>
                </div>

                {/* Needle Base Pin */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-8 h-8 bg-[#111] border-4 border-[#222] rounded-full z-20 shadow-xl"></div>
            </div>

            <div className="text-center relative z-10 w-full space-y-1">
                <div className="flex items-center justify-center gap-4">
                    <div className={`text-[48px] font-black tracking-tighter ${labelColor}`}>
                        {normalizedScore.toFixed(1)}
                    </div>
                    <div className="flex flex-col items-start">
                        <div className={`text-[10px] font-black uppercase tracking-[0.3em] ${labelColor}`}>{label}</div>
                        <div className="text-[9px] font-black text-[#333] uppercase tracking-widest">Protocol Stats</div>
                    </div>
                </div>
            </div>

            {/* Status Indicator Bar */}
            <div className="w-full h-1 bg-[#0B0B0B] rounded-full overflow-hidden mt-6 relative z-10">
                <div
                    className="h-full transition-all duration-1000 opacity-50"
                    style={{ backgroundColor: color, width: `${normalizedScore * 10}%` }}
                />
            </div>
        </div>
    );
};
