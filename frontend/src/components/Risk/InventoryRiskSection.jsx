import React from 'react';
import { Boxes, Check, AlertTriangle, Activity, Database, Layers, Brain, Zap, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRisk } from '../../contexts/RiskContext';
import AlertNotificationCard from '../Alerts/AlertNotificationCard';

const InventoryRiskSection = ({ inventoryRisks = [] }) => {
    const { acknowledgeAlert, resolveRisk, deliveryRisks = [] } = useRisk();

    // Map delivery risks that have high inventory sensitivity to the alert format
    const mappedDeliveryRisks = deliveryRisks
        .filter(r => ['HIGH', 'CRITICAL'].includes(r.inventory_sensitivity))
        .map(r => ({
            risk_id: `delivery-${r.order_id}`,
            risk_type: 'delivery_logistics',
            risk_category: 'logistics',
            severity: r.risk_level?.toLowerCase() || 'medium',
            title: `Logistics Threat: Order #${r.order_id}`,
            message: `${r.weather_condition || 'Weather Anomaly'} | ${r.traffic_delay_mins || 0}m Traffic Latency | ${r.distance_km || 0}km Vector.`,
            description: `Inventory sensitivity is ${r.inventory_sensitivity}. Real-time monitoring detects elevation in environmental risk factors.`,
            detected_at: r.last_evaluated || new Date().toISOString(),
            risk_score: r.risk_score,
            risk_factors: {
                weather: r.weather_condition,
                traffic_delay: `${r.traffic_delay_mins}m`,
                distance: `${r.distance_km}km`,
                sensitivity: r.inventory_sensitivity
            }
        }));

    // Combine both streams
    const allRisks = [...mappedDeliveryRisks, ...inventoryRisks];

    const handleAcknowledge = async (id) => {
        console.log('Acknowledging risk:', id);
        // If it's a delivery risk, we might want a different handler, 
        // but for now we follow the existing pattern
        if (acknowledgeAlert) await acknowledgeAlert(id);
    };

    const handleResolve = async (id) => {
        console.log('Resolving risk:', id);
        if (resolveRisk) await resolveRisk(id);
    };

    if (allRisks.length === 0) {
        return (
            <div className="py-24 flex flex-col items-center justify-center text-center bg-[#0B0B0B]/30 border border-dashed border-white/5 rounded-[40px] gap-8 group">
                <div className="w-20 h-20 rounded-[32px] bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform duration-700">
                    <Check size={40} />
                </div>
                <div className="space-y-2">
                    <h3 className="text-[16px] font-black text-white uppercase tracking-widest italic">Inventory Baseline Stable</h3>
                    <p className="text-[10px] font-black text-[#222] uppercase tracking-[0.3em]">No supply chain depletion vectors detected</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* ── Section Header ── */}
            <div className="bg-[#0B0B0B] border border-white/5 rounded-[32px] p-6 flex items-center justify-between shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-[0.02] text-[#3B82F6] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                    <Boxes size={80} />
                </div>

                <div className="flex items-center gap-5 relative z-10">
                    <div className="w-12 h-12 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/20 flex items-center justify-center text-[#3B82F6] shadow-xl animate-pulse">
                        <Database size={20} />
                    </div>
                    <div>
                        <h3 className="text-[13px] font-black text-white uppercase tracking-[0.3em]">Asset Depletion Trace</h3>
                        <p className="text-[9px] font-black text-[#333] uppercase tracking-widest italic">Neural V5 Inventory Analysis</p>
                    </div>
                </div>

                <div className="flex items-center gap-6 relative z-10">
                    <div className="px-4 py-2 bg-white/[0.02] border border-white/5 rounded-xl text-[#3B82F6] text-[10px] font-black uppercase tracking-widest italic group-hover:border-[#3B82F6]/20 transition-all">
                        {allRisks.length} Depletion Vectors
                    </div>
                </div>
            </div>

            {/* ── Risk Notification Stream ── */}
            <div className="grid grid-cols-1 gap-6">
                <AnimatePresence>
                    {allRisks.map((risk, idx) => (
                        <motion.div
                            key={risk.risk_id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                        >
                            <AlertNotificationCard
                                alert={risk}
                                onAcknowledge={handleAcknowledge}
                                onResolve={handleResolve}
                                showActions={false}
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* ── Strategic Insight Footer ── */}
            <div className="flex items-center gap-4 px-8 py-6 bg-emerald-500/5 border border-emerald-500/10 rounded-[28px] group/footer overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/[0.02] to-transparent opacity-0 group-hover/footer:opacity-100 transition-opacity" />
                <Brain size={18} className="text-emerald-500 group-hover/footer:scale-110 transition-transform" />
                <p className="text-[11px] font-medium text-emerald-400/80 leading-relaxed italic relative z-10">
                    Asset depletion vectors are being cross-referenced with global demand velocity and temporal supply fluctuations.
                </p>
            </div>
        </div>
    );
};

export default InventoryRiskSection;
