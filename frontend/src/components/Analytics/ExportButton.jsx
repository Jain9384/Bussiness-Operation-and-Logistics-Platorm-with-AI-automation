import React, { useState } from 'react';
import axios from 'axios';
import { Download, FileJson, FileText, ChevronDown, Zap, Shield, Database, Activity, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ExportButton = ({ filters }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [exporting, setExporting] = useState(false);

    const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

    const handleExport = async (format, type) => {
        setExporting(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${API_BASE}/analytics/export`,
                { format, type, filters },
                {
                    headers: { Authorization: `Bearer ${token}` },
                    responseType: 'blob'
                }
            );

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `TACTICAL-REPORT-${type.toUpperCase()}-${Date.now()}.${format}`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            setIsOpen(false);
        } catch (error) {
            console.error('Export Failure:', error);
        } finally {
            setExporting(false);
        }
    };

    return (
        <div className="relative inline-block text-left">
            <button
                onClick={() => setIsOpen(!isOpen)}
                disabled={exporting}
                className={`group flex items-center gap-4 px-8 py-4 rounded-2xl bg-[#111111] border border-white/5 hover:border-[#3B82F6]/40 transition-all shadow-2xl active:scale-95 ${exporting ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                {exporting ? (
                    <RefreshCw size={16} className="text-[#3B82F6] animate-spin" />
                ) : (
                    <Download size={16} className="text-[#333] group-hover:text-[#3B82F6] transition-colors" />
                )}
                <span className="text-[11px] font-black text-white uppercase tracking-[0.3em] min-w-[100px] text-left italic">
                    {exporting ? 'SYNDICATING...' : 'Data Syndicate'}
                </span>
                <ChevronDown size={14} className={`text-[#222] transition-transform duration-500 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-4 w-72 bg-[#0B0B0B] border border-white/10 rounded-[32px] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)] z-50 overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 p-4 opacity-[0.02] text-white">
                            <Database size={80} />
                        </div>

                        <div className="space-y-8 relative z-10">
                            {[
                                { id: 'kpis', label: 'Tactical KPIs', icon: Zap },
                                { id: 'revenue-trends', label: 'Fiscal Velocity', icon: Activity },
                                { id: 'top-products', label: 'Asset Clusters', icon: Shield }
                            ].map((section) => (
                                <div key={section.id} className="space-y-3">
                                    <div className="flex items-center gap-3 mb-4">
                                        <section.icon size={12} className="text-[#3B82F6]/40" />
                                        <h4 className="text-[9px] font-black text-[#333] uppercase tracking-[0.4em] italic">{section.label}</h4>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleExport('csv', section.id)}
                                            className="flex-1 py-3 bg-white/[0.02] border border-white/5 rounded-xl text-[10px] font-black text-white/60 uppercase tracking-widest hover:bg-[#3B82F6] hover:text-[#0B0B0B] hover:border-[#3B82F6] transition-all"
                                        >
                                            .CSV
                                        </button>
                                        <button
                                            onClick={() => handleExport('json', section.id)}
                                            className="flex-1 py-3 bg-white/[0.02] border border-white/5 rounded-xl text-[10px] font-black text-white/60 uppercase tracking-widest hover:bg-[#3B82F6] hover:text-[#0B0B0B] hover:border-[#3B82F6] transition-all"
                                        >
                                            .JSON
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ExportButton;
