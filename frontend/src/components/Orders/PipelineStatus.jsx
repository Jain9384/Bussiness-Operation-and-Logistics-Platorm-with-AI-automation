import React, { useState } from 'react';
import {
    CheckCircle2, Settings, Truck, PackageCheck,
    XCircle, AlertTriangle, Loader2, ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PIPELINE_STAGES = [
    { key: 'confirmed', label: 'Registered', Icon: CheckCircle2, description: 'Order validated' },
    { key: 'processing', label: 'Processing', Icon: Settings, description: 'Resources allocated' },
    { key: 'shipped', label: 'Transit', Icon: Truck, description: 'In-route delivery' },
    { key: 'delivered', label: 'Terminal', Icon: PackageCheck, description: 'Handover complete' }
];

const TERMINAL_STATUSES = ['cancelled'];

const PipelineStatus = ({ order, onStatusChange, loading = false }) => {
    const [confirmDialog, setConfirmDialog] = useState(null);
    const [notes, setNotes] = useState('');
    const currentStatus = (order?.status || '').toLowerCase();
    const isTerminal = TERMINAL_STATUSES.includes(currentStatus);
    const currentIndex = PIPELINE_STAGES.findIndex(s => s.key === currentStatus);

    const getStageState = (idx) => {
        if (isTerminal) return 'cancelled';
        if (idx < currentIndex) return 'completed';
        if (idx === currentIndex) return 'current';
        return 'upcoming';
    };

    const canAdvanceToNext = () => {
        if (isTerminal || loading || currentIndex === PIPELINE_STAGES.length - 1) return false;
        return true;
    };

    const handleAdvance = () => {
        const nextStage = PIPELINE_STAGES[currentIndex + 1];
        if (nextStage) {
            setConfirmDialog(nextStage);
            setNotes('');
        }
    };

    const confirmAdvance = () => {
        if (confirmDialog && onStatusChange) {
            onStatusChange(confirmDialog.key, notes);
        }
        setConfirmDialog(null);
        setNotes('');
    };

    const handleCancel = () => {
        setConfirmDialog({ key: 'cancelled', label: 'Cancelled' });
        setNotes('');
    };

    return (
        <div className="bg-[#121212] border border-white/[0.05] rounded-[12px] p-8 shadow-sm overflow-x-auto">
            {/* Horizontal Stepper */}
            <div className="relative flex justify-between items-center max-w-[800px] mx-auto mb-10">
                {/* Background Line */}
                <div className="absolute top-[18px] left-[40px] right-[40px] h-[2px] bg-white/[0.05] z-0" />
                
                {/* Progress Line */}
                {currentIndex >= 0 && !isTerminal && (
                    <div 
                        className="absolute top-[18px] left-[40px] h-[2px] bg-[#D4A017] transition-all duration-700 z-0 shadow-[0_0_10px_rgba(212,160,23,0.3)]"
                        style={{ width: `calc(${(currentIndex / (PIPELINE_STAGES.length - 1)) * 100}% - ${(currentIndex / (PIPELINE_STAGES.length - 1)) * 80}px)` }}
                    />
                )}

                {PIPELINE_STAGES.map((stage, idx) => {
                    const state = getStageState(idx);
                    const StageIcon = stage.Icon;
                    
                    return (
                        <div key={stage.key} className="flex flex-col items-center relative z-10 w-24">
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${
                                state === 'completed' ? 'bg-[#D4A017] border-[#D4A017] text-black shadow-[0_0_15px_rgba(212,160,23,0.4)]' :
                                state === 'current' ? 'bg-[#121212] border-[#D4A017] text-[#D4A017] shadow-[0_0_20px_rgba(212,160,23,0.5)]' :
                                state === 'cancelled' ? 'bg-[#121212] border-red-500/50 text-red-500' :
                                'bg-[#1A1A1A] border-white/[0.05] text-white/20'
                            }`}>
                                {state === 'completed' ? <CheckCircle2 size={18} /> : <StageIcon size={16} />}
                            </div>
                            <div className="text-center mt-3">
                                <div className={`text-[13px] font-bold tracking-wide ${
                                    state === 'completed' ? 'text-white' :
                                    state === 'current' ? 'text-[#D4A017]' :
                                    state === 'cancelled' ? 'text-red-400' : 'text-white/40'
                                }`}>
                                    {stage.label}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Action Buttons */}
            {!isTerminal && currentStatus !== 'delivered' && (
                <div className="flex items-center justify-center gap-4 pt-6 border-t border-white/[0.05]">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleAdvance}
                        disabled={!canAdvanceToNext() || loading}
                        className={`px-8 py-2.5 rounded-full text-[13px] font-bold uppercase tracking-wider transition-all shadow-lg ${
                            canAdvanceToNext() 
                            ? 'bg-[#D4A017] text-black hover:shadow-[#D4A017]/20 cursor-pointer' 
                            : 'bg-white/5 text-white/20 border border-white/5 cursor-not-allowed'
                        }`}
                    >
                        Advance
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleCancel}
                        disabled={loading}
                        className="px-8 py-2.5 bg-red-500 text-white rounded-full text-[13px] font-bold uppercase tracking-wider hover:bg-red-600 transition-all shadow-lg hover:shadow-red-500/20"
                    >
                        Abort Order
                    </motion.button>
                </div>
            )}

            {/* ═══ MODALS ═══ */}
            <AnimatePresence>
                {confirmDialog && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-lg px-6"
                        onClick={() => setConfirmDialog(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 10 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 10 }}
                            className="bg-[#121212] border border-white/[0.06] rounded-2xl p-8 max-w-md w-full shadow-elevated space-y-6"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${confirmDialog.key === 'cancelled'
                                    ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                                    : 'bg-[#D4A017]/10 text-[#D4A017] border border-[#D4A017]/20'
                                    }`}>
                                    {confirmDialog.key === 'cancelled' ? <AlertTriangle size={24} /> : <CheckCircle2 size={24} />}
                                </div>
                                <div>
                                    <h4 className="text-[16px] font-bold text-white">
                                        {confirmDialog.key === 'cancelled' ? 'Abort Order?' : `Advance to ${confirmDialog.label}?`}
                                    </h4>
                                    <p className="text-[11px] text-[#555]">Authorization required</p>
                                </div>
                            </div>

                            <div className="bg-[#0B0B0B] border border-white/[0.04] rounded-xl p-4">
                                <div className="flex items-start gap-3">
                                    <ShieldCheck size={14} className="mt-0.5 text-[#D4A017] shrink-0" />
                                    <p className="text-[11px] text-[#666] leading-relaxed">
                                        {confirmDialog.key === 'cancelled'
                                            ? 'This will restore assets and release logistics operators.'
                                            : 'Advancing triggers automated notifications and asset locks.'}
                                    </p>
                                </div>
                            </div>

                            <textarea
                                className="w-full h-20 bg-[#0B0B0B] border border-white/[0.06] rounded-xl px-4 py-3 text-[12px] text-white outline-none focus:border-[#D4A017]/40 transition-all placeholder:text-[#333] resize-none"
                                placeholder="Notes (optional)..."
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                            />

                            <div className="flex gap-3">
                                <button
                                    className="flex-1 h-11 rounded-xl border border-white/[0.06] text-[#666] font-semibold text-[12px] hover:text-white hover:border-white/[0.12] transition-all"
                                    onClick={() => setConfirmDialog(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmAdvance}
                                    disabled={loading}
                                    className={`flex-1 h-11 rounded-xl font-semibold text-[12px] shadow-lg transition-all active:scale-[0.98] flex items-center justify-center ${confirmDialog.key === 'cancelled'
                                        ? 'bg-red-500 text-white hover:shadow-red-500/20'
                                        : 'bg-[#D4A017] text-[#0B0B0B] hover:shadow-[#D4A017]/20'
                                        }`}
                                >
                                    {loading ? <Loader2 size={18} className="animate-spin" /> : 'Confirm'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PipelineStatus;
