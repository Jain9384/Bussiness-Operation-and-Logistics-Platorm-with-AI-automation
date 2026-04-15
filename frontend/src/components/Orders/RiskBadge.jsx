import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, ShieldCheck, Activity } from 'lucide-react';

/**
 * RiskBadge - AGI-Driven Risk Visualization Component
 * Displays a color-coded badge with an AGI recommendation icon.
 */
const RiskBadge = ({ riskScore, recommendation, manualReview }) => {
    let colorClass = 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]';
    let Icon = ShieldCheck;
    let label = 'Nominal Risk';
    let pulse = false;

    if (riskScore >= 70 || manualReview) {
        colorClass = 'bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.15)]';
        Icon = ShieldAlert;
        label = 'Critical Breach';
        pulse = true;
    } else if (riskScore >= 30) {
        colorClass = 'bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]';
        Icon = Activity;
        label = 'Elevated Risk';
    }

    return (
        <div className={`inline-flex items-center gap-3 px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105 ${colorClass}`}>
            <Icon size={14} className={pulse ? 'animate-pulse' : ''} />
            <div className="flex items-center gap-2">
                <span className="opacity-90">{label}</span>
                <span className="w-1 h-3 bg-current/20 rounded-full" />
                <span className="font-mono text-[11px] tracking-tighter">{riskScore}%</span>
            </div>
            {recommendation && (
                <div className="ml-2 pl-3 border-l border-current/20 normal-case font-black text-[9px] opacity-60 italic tracking-tight">
                    {recommendation.toUpperCase()}
                </div>
            )}
        </div>
    );
};

export default RiskBadge;
