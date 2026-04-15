import React, { useMemo } from 'react';
import { MapPin, Truck, AlertTriangle, CloudRain, Package, Navigation } from 'lucide-react';

export default function RiskMap({ risks = [] }) {
    // Separate delivery risks (have real coords) from inventory risks
    const activeRouteRisks = useMemo(() => 
        risks.filter(r => r.risk_type === 'Order Risk' && r.metadata?.coords),
    [risks]);

    const inventoryRisks = useMemo(() =>
        risks.filter(r => r.risk_type === 'Inventory Risk' || r.risk_type === 'Low Stock'),
    [risks]);

    return (
        <div className="relative w-full h-full bg-[#080808] rounded-[30px] overflow-hidden border border-[#1A1A1A] group">
            {/* Grid Background */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" 
                 style={{ backgroundImage: 'radial-gradient(#3B82F6 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
            
            {/* Map UI Elements */}
            <div className="absolute top-6 left-6 z-10 space-y-2">
                <div className="bg-[#121212]/80 backdrop-blur-md border border-[#222] px-4 py-2 rounded-xl flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-[#3B82F6] animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#3B82F6]">Live Geospatial Risk Feed</span>
                </div>
                <div className="bg-[#121212]/60 border border-[#1a1a1a] px-3 py-1.5 rounded-lg">
                    <span className="text-[9px] text-[#555]">{activeRouteRisks.length} delivery · {inventoryRisks.length} inventory risks</span>
                </div>
            </div>

            <div className="absolute top-6 right-6 z-10 flex gap-2">
                <button className="p-2 bg-[#121212]/80 backdrop-blur-md border border-[#222] rounded-lg text-[#666] hover:text-white transition-colors">
                    <Navigation size={16} />
                </button>
            </div>

            {/* Simulated Map Content */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-full h-full p-20">
                    {/* Warehouse Hub */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                        <div className="w-5 h-5 bg-[#3B82F6] rounded-full shadow-[0_0_25px_rgba(59,130,246,0.6)]" />
                        <span className="text-[9px] font-black text-[#3B82F6] mt-2 uppercase tracking-tighter">Central Hub</span>
                    </div>

                    {/* Delivery Risk Points (with real coords from DeliveryRisk table) */}
                    {activeRouteRisks.map((risk, idx) => {
                        const seed = risk.id ? risk.id.toString() : String(idx);
                        const x = (parseInt(seed.slice(0, 2), 16) % 70) + 15;
                        const y = (parseInt(seed.slice(2, 4), 16) % 70) + 15;
                        const isCritical = ['Critical', 'CRITICAL'].includes(risk.risk_level);
                        const isHigh = ['High', 'HIGH'].includes(risk.risk_level);
                        const color = isCritical ? '#EF4444' : (isHigh ? '#3B82F6' : '#3B82F6');

                        return (
                            <div 
                                key={`dr-${risk.id || idx}`}
                                className="absolute transition-all duration-1000"
                                style={{ left: `${x}%`, top: `${y}%` }}
                            >
                                <svg className="absolute pointer-events-none overflow-visible" style={{ left: 0, top: 0, width: '1px', height: '1px' }}>
                                    <line 
                                        x1="0" y1="0" 
                                        x2={`${(50 - x) * 3}px`}
                                        y2={`${(50 - y) * 2}px`}
                                        stroke={color} strokeWidth="1" strokeDasharray="4 4" opacity="0.25"
                                    />
                                </svg>
                                <div className="relative group/pin cursor-pointer">
                                    <div className="absolute -inset-4 rounded-full opacity-0 group-hover/pin:opacity-10 transition-opacity" style={{ background: color }} />
                                    <div className={`absolute -inset-2 rounded-full border opacity-20 ${isCritical ? 'animate-ping' : ''}`} style={{ borderColor: color }} />
                                    <div className="relative flex items-center justify-center">
                                        {risk.metadata?.weather?.condition === 'Rain' ? <CloudRain size={18} style={{ color }} /> : 
                                         (isCritical ? <AlertTriangle size={18} style={{ color }} /> : <Truck size={18} style={{ color }} />)}
                                    </div>
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 opacity-0 group-hover/pin:opacity-100 transition-all pointer-events-none w-52 z-20">
                                        <div className="bg-[#121212] border border-[#222] p-3 rounded-xl shadow-2xl">
                                            <p className="text-[10px] font-black text-white mb-1 uppercase tracking-tight">Order: {risk.order?.order_number || risk.asset_name}</p>
                                            <p className="text-[9px] text-[#666] mb-2">{(risk.reason || '').slice(0, 60)}{risk.reason?.length > 60 ? '...' : ''}</p>
                                            {risk.metadata?.coords && (
                                                <p className="text-[8px] text-[#444] mb-2">📍 {risk.metadata.coords.lat?.toFixed(4)}, {risk.metadata.coords.lng?.toFixed(4)}</p>
                                            )}
                                            <div className="flex items-center justify-between border-t border-[#222] pt-2">
                                                <span className="text-[8px] font-black uppercase" style={{ color }}>{risk.risk_level} Risk</span>
                                                <span className="text-[10px] font-black text-white">{parseFloat(risk.risk_score || 0).toFixed(1)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {/* Inventory Risk Points (no real coords — placed deterministically around hub) */}
                    {inventoryRisks.slice(0, 8).map((risk, idx) => {
                        const angle = (idx / Math.max(inventoryRisks.length, 1)) * 360;
                        const rad = (angle * Math.PI) / 180;
                        const radius = 22; // percent from center
                        const x = 50 + radius * Math.cos(rad);
                        const y = 50 + radius * Math.sin(rad);
                        const isCritical = ['Critical', 'CRITICAL'].includes(risk.risk_level);
                        const isHigh = ['High', 'HIGH'].includes(risk.risk_level);
                        const color = isCritical ? '#EF4444' : (isHigh ? '#3B82F6' : '#3B82F6');

                        return (
                            <div
                                key={`inv-${risk.id || idx}`}
                                className="absolute transition-all duration-1000"
                                style={{ left: `${x}%`, top: `${y}%` }}
                            >
                                <div className="relative group/pin cursor-pointer">
                                    <div className={`absolute -inset-2 rounded-full border opacity-20 ${isCritical ? 'animate-ping' : ''}`} style={{ borderColor: color }} />
                                    <div className="relative flex items-center justify-center">
                                        <Package size={16} style={{ color }} />
                                    </div>
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 opacity-0 group-hover/pin:opacity-100 transition-all pointer-events-none w-48 z-20">
                                        <div className="bg-[#121212] border border-[#222] p-3 rounded-xl shadow-2xl">
                                            <p className="text-[10px] font-black text-white mb-1 uppercase tracking-tight">{risk.asset_name || 'Inventory'}</p>
                                            <p className="text-[9px] text-[#666] mb-2">{(risk.reason || '').slice(0, 55)}{risk.reason?.length > 55 ? '...' : ''}</p>
                                            <div className="flex items-center justify-between border-t border-[#222] pt-2">
                                                <span className="text-[8px] font-black uppercase" style={{ color }}>{risk.risk_level} · Low Stock</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Legend */}
            <div className="absolute bottom-6 left-6 flex gap-4">
                {[
                    { label: 'Critical', color: '#EF4444' },
                    { label: 'High', color: '#3B82F6' },
                    { label: 'Moderate', color: '#3B82F6' }
                ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-[8px] font-black uppercase tracking-widest text-[#444]">{item.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
