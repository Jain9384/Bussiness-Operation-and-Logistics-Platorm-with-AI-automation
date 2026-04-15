import React from 'react';
import GaugeChart from 'react-gauge-chart';
import { Shield, ShieldAlert, AlertTriangle, Check, Zap, Activity, Radio, Cpu, Target } from 'lucide-react';
import { motion } from 'framer-motion';

const RiskScoreGauge = ({ score }) => {
    // Normalize score to 0-1 range for gauge
    const normalizedScore = Math.min(Math.max(score, 0), 10) / 10;

    // Determine severity level
    const getSeverityLevel = (score) => {
        if (score >= 8) return { level: 'critical', color: '#EF4444', label: 'CRITICAL THREAT', icon: ShieldAlert };
        if (score >= 6) return { level: 'high', color: '#3B82F6', label: 'HIGH EXPOSURE', icon: AlertTriangle };
        if (score >= 3) return { level: 'medium', color: '#3B82F6', label: 'MODERATE VARIANCE', icon: Activity };
        return { level: 'low', color: '#10B981', label: 'NOMINAL FLOW', icon: Check };
    };

    const severity = getSeverityLevel(score);
    const StatusIcon = severity.icon;

    return (
        <div className="flex flex-col items-center">
            {/* ── Gauge Vessel ── */}
            <div className="relative w-full max-w-[360px] p-10 bg-[#0B0B0B] rounded-[48px] border border-white/5 shadow-2xl group overflow-hidden">
                {/* Visual Glow Layer */}
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#3B82F6]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

                <div className="relative z-10">
                    <GaugeChart
                        id="risk-gauge-enterprise"
                        nrOfLevels={30}
                        colors={['#10B981', '#3B82F6', '#3B82F6', '#EF4444']}
                        arcWidth={0.12}
                        percent={normalizedScore}
                        textColor="#FFFFFF"
                        needleColor="#222"
                        needleBaseColor="#444"
                        hideText={true}
                        animate={true}
                        animDelay={100}
                        cornerRadius={2}
                        marginInPercent={0.05}
                    />
                </div>

                {/* ── Internal Display ── */}
                <div className="flex flex-col items-center mt-[-40px] relative z-20">
                    <div className="flex items-baseline gap-2 mb-2">
                        <span
                            className="text-6xl font-black italic tracking-tighter transition-colors duration-700 drop-shadow-2xl"
                            style={{ color: severity.color }}
                        >
                            {Number(score || 0).toFixed(1)}
                        </span>
                        <span className="text-[14px] font-black text-[#222] uppercase tracking-[0.2em] font-mono">/ 10.0</span>
                    </div>

                    <div className="flex items-center gap-3 px-6 py-2 bg-white/[0.02] border border-white/5 rounded-2xl shadow-xl hover:border-white/10 transition-all">
                        <StatusIcon size={14} style={{ color: severity.color }} className={severity.level === 'critical' ? 'animate-pulse' : ''} />
                        <span className="text-[11px] font-black uppercase tracking-[0.4em] italic text-white/90">
                            {severity.label}
                        </span>
                    </div>
                </div>
            </div>

            {/* ── Sub-Metrics / Legend Grid ── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12 w-full">
                {[
                    { label: 'Nominal', range: '0.0 - 3.0', color: '#10B981' },
                    { label: 'Moderate', range: '3.1 - 6.0', color: '#3B82F6' },
                    { label: 'High', range: '6.1 - 8.0', color: '#3B82F6' },
                    { label: 'Critical', range: '8.1 - 10.0', color: '#EF4444' }
                ].map((item, i) => (
                    <div key={i} className="bg-[#111111] border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all group/legend text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}40` }} />
                            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">{item.label}</span>
                        </div>
                        <div className="text-[11px] font-black text-[#333] font-mono italic group-hover/legend:text-[#3B82F6] transition-colors">{item.range}</div>
                    </div>
                ))}
            </div>

            <div className="mt-12 flex items-center gap-4 px-8 py-4 bg-white/[0.02] border border-white/5 rounded-full opacity-40 hover:opacity-100 transition-opacity">
                <Radio size={14} className="text-[#333]" />
                <span className="text-[9px] font-black text-[#444] uppercase tracking-[0.4em] italic">Neural Model Calibration: V5.82</span>
            </div>
        </div>
    );
};

export default RiskScoreGauge;
