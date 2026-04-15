import React, { useState } from 'react';
import {
    Package,
    AlertTriangle,
    BrainCircuit,
    CheckCircle2,
    Clock,
    Truck
} from 'lucide-react';

const LowStockAlertCard = ({ alert, onProcess }) => {
    const [processing, setProcessing] = useState(false);

    const getSeverityStyle = (severity) => {
        switch (severity) {
            case 'critical':
                return { border: '#EF4444', bg: 'rgba(239, 68, 68, 0.1)', icon: '#EF4444' };
            case 'high':
                return { border: '#3B82F6', bg: 'rgba(245, 158, 11, 0.1)', icon: '#3B82F6' };
            default:
                return { border: '#3B82F6', bg: 'rgba(59, 130, 246, 0.1)', icon: '#3B82F6' };
        }
    };

    const style = getSeverityStyle(alert.severity);
    const stockRatio = alert.quantity / (alert.reorder_threshold || 10);

    const handleProcessClick = async () => {
        setProcessing(true);
        await onProcess(alert.alert_id);
        setProcessing(false);
    };

    return (
        <div
            className="p-5 rounded-2xl mb-4 transition-all"
            style={{
                backgroundColor: '#242424',
                borderLeft: `4px solid ${style.border}`,
                borderTop: '1px solid #2B2C2C',
                borderRight: '1px solid #2B2C2C',
                borderBottom: '1px solid #2B2C2C',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}
        >
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: '#FFFFFF' }}>
                        <AlertTriangle size={20} color={style.icon} />
                        {alert.item_name}
                    </h3>
                    <div className="flex items-center gap-2 mt-2">
                        <span
                            className="px-2 py-1 text-xs font-bold rounded-lg uppercase"
                            style={{ backgroundColor: style.bg, color: style.icon, border: `1px solid ${style.border}` }}
                        >
                            {alert.severity} PRIORITY
                        </span>
                    </div>
                </div>

                <button
                    onClick={handleProcessClick}
                    disabled={processing || alert.recommended_quantity}
                    className="px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg text-sm"
                    style={{
                        backgroundColor: alert.recommended_quantity ? '#2B2C2C' : '#8B5CF6',
                        color: alert.recommended_quantity ? '#A0A0A0' : '#FFFFFF',
                        opacity: processing ? 0.7 : 1
                    }}
                >
                    {processing ? (
                        <div className="w-4 h-4 rounded-full border-2 border-white animate-spin" style={{ borderTopColor: 'transparent' }} />
                    ) : (
                        <BrainCircuit size={18} />
                    )}
                    {alert.recommended_quantity ? 'Processed' : 'Process with AGI'}
                </button>
            </div>

            <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: '#A0A0A0' }}>Current Stock</span>
                    <span style={{ color: '#FFFFFF', fontWeight: 'bold' }}>
                        {alert.quantity} / {alert.reorder_threshold}
                    </span>
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden" style={{ backgroundColor: '#2B2C2C' }}>
                    <div
                        className="h-full rounded-full"
                        style={{
                            width: `${Math.min(stockRatio * 100, 100)}%`,
                            backgroundColor: stockRatio < 0.5 ? '#EF4444' : '#3B82F6'
                        }}
                    />
                </div>
            </div>

            {alert.recommended_quantity && (
                <div className="p-4 rounded-xl mt-4" style={{ backgroundColor: '#2B2C2C', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
                    <div className="flex items-center gap-2 mb-2">
                        <BrainCircuit size={16} color="#8B5CF6" />
                        <span className="font-bold text-sm" style={{ color: '#8B5CF6' }}>AGI Recommendation Generated</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-3">
                        <div>
                            <div className="text-xs" style={{ color: '#A0A0A0' }}>Action Plan</div>
                            <div className="font-bold mt-1 flex items-center gap-2" style={{ color: '#FFFFFF' }}>
                                <Package size={14} color="#4ADE80" />
                                Reorder {alert.recommended_quantity} units
                            </div>
                        </div>

                        {alert.recommended_supplier && (
                            <div>
                                <div className="text-xs" style={{ color: '#A0A0A0' }}>Optimal Supplier</div>
                                <div className="font-bold mt-1 flex items-center gap-2" style={{ color: '#FFFFFF' }}>
                                    <Truck size={14} color="#60A5FA" />
                                    {alert.recommended_supplier}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-3 text-xs flex items-center gap-1" style={{ color: '#A0A0A0' }}>
                        <Clock size={12} />
                        Calculated urgency: <span style={{ color: '#FFFFFF', fontWeight: 'bold' }}>{((alert.urgency_score || 0) * 100).toFixed(0)}%</span>
                        (Based on est. demand of {alert.estimated_demand} units)
                    </div>
                </div>
            )}
        </div>
    );
};

export default LowStockAlertCard;
