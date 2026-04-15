


















import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRisk } from '../../contexts/RiskContext';
import {
    Shield, ShieldAlert, AlertTriangle, TrendingUp,
    Mail, Truck, Box as Boxes, LayoutDashboard,
    RefreshCw, ArrowUpRight, ArrowDownRight, Activity,
    ChevronRight, MoreHorizontal, Zap, ShieldCheck
} from 'lucide-react';
import RiskKPICard from '../../components/Risk/RiskKPICard';
import RiskAnalysisGauge from '../../components/Risk/RiskAnalysisGauge';
import RiskTrajectoryChart from '../../components/Risk/RiskTrajectoryChart';
import RiskMap from '../../components/Risk/RiskMap';
import RiskExplainer from '../../components/AI/RiskExplainer';

export default function RiskDashboard() {
    const navigate = useNavigate();
    const {
        fetchInventoryRisks,
        fetchOrderRisks,
        fetchAllRisks,
        orderRisks,
        inventoryRisks,
        allRisks,
        refreshAll,
        loading,
        fetchLiveRiskScore,
        fetchLiveRiskHistory,
        socket
    } = useRisk();

    const [activeTab, setActiveTab] = useState('all');
    const [liveRisk, setLiveRisk] = useState({ riskScore: 0, status: 'Calculatiing...' });
    const [riskHistoryData, setRiskHistoryData] = useState([]);

    // Add state for RiskExplainer
    const [selectedRisk, setSelectedRisk] = useState(null);
    const [showExplainer, setShowExplainer] = useState(false);

    useEffect(() => {
        const loadInitialData = async () => {
            const [liveScore, liveHistory, orders, inventory, all] = await Promise.all([
                fetchLiveRiskScore(),
                fetchLiveRiskHistory(),
                fetchOrderRisks(),
                fetchInventoryRisks(),
                fetchAllRisks()
            ]);

            if (liveScore) setLiveRisk(liveScore);
            if (liveHistory) setRiskHistoryData(liveHistory);
        };

        loadInitialData();
        const interval = setInterval(async () => {
            const [liveScore, liveHistory] = await Promise.all([
                fetchLiveRiskScore(),
                fetchLiveRiskHistory(),
                fetchAllRisks()
            ]);
            if (liveScore) setLiveRisk(liveScore);
            if (liveHistory) setRiskHistoryData(liveHistory);
        }, 10000);

        if (socket) {
            const handleSocketEvent = async () => {
                const [liveScore, liveHistory] = await Promise.all([
                    fetchLiveRiskScore(),
                    fetchLiveRiskHistory()
                ]);
                if (liveScore) setLiveRisk(liveScore);
                if (liveHistory) setRiskHistoryData(liveHistory);
            };
            
            socket.on('order_risk_update', handleSocketEvent);
            socket.on('inventory_risk', handleSocketEvent);
            socket.on('risk_updated', handleSocketEvent);

            return () => {
                clearInterval(interval);
                socket.off('order_risk_update', handleSocketEvent);
                socket.off('inventory_risk', handleSocketEvent);
                socket.off('risk_updated', handleSocketEvent);
            };
        }

        return () => clearInterval(interval);
    }, [socket, fetchLiveRiskScore, fetchLiveRiskHistory, fetchAllRisks]);

    // Add handler for opening risk details
    const handleRiskClick = (risk) => {
        const isOrder = !!(risk.order_id || risk.order);
        const isInventory = !!(risk.product || risk.item);

        const type = isOrder ? 'Order Risk' : (isInventory ? 'Inventory Risk' : (risk.type || 'System Risk'));

        const getTitle = () => {
            if (isOrder) return risk.order?.order_number || risk.order_id || `ID-${risk.id?.slice(0, 8)}`;
            if (isInventory) return risk.product?.product_name || risk.item || 'Generic Asset';
            return risk.sourceId || risk.item || 'Operational Alert';
        };

        const getSeverity = () => {
            const level = (risk.risk_level || risk.riskLevel || 'Medium').toLowerCase();
            return level;
        };

        setSelectedRisk({
            ...risk,
            type,
            title: getTitle(),
            severity: getSeverity()
        });
        setShowExplainer(true);
    };

    if (loading && !liveRisk.riskScore) {
        return (
            <div className="min-h-screen bg-[#0B0B0B] flex flex-col items-center justify-center gap-6">
                <div className="w-16 h-16 border-4 border-[#3B82F6]/20 border-t-[#3B82F6] rounded-full animate-spin" />
            </div>
        );
    }

    const criticalCount = allRisks ? allRisks.filter(r => (r.risk_level || r.riskLevel || r.severity || '').toUpperCase() === 'CRITICAL').length : 0;
    const highCount = allRisks ? allRisks.filter(r => (r.risk_level || r.riskLevel || r.severity || '').toUpperCase() === 'HIGH').length : 0;
    const activeCount = allRisks ? allRisks.length : 0;

    const kpiData = [
        { title: 'Overall Risk Score', value: liveRisk.riskScore.toFixed(1), trend: '-1.5%', icon: Shield, data: [{ value: 4 }, { value: 3.5 }, { value: 3 }] },
        { title: 'Active Risks', value: activeCount.toString(), trend: '-5.2%', icon: AlertTriangle, data: [{ value: 6 }, { value: 4 }, { value: 4 }] },
        { title: 'High Priority', value: highCount.toString(), trend: '0%', icon: Activity, data: [{ value: 2 }, { value: 3 }, { value: 1 }] },
        { title: 'Critical Alerts', value: criticalCount.toString(), trend: '0%', icon: Mail, data: [{ value: 0 }, { value: 1 }, { value: 1 }] }
    ];

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white">
            {/* Add RiskExplainer overlay */}
            {showExplainer && selectedRisk && (
                <RiskExplainer
                    risk={selectedRisk}
                    onClose={() => setShowExplainer(false)}
                />
            )}

            <div className="w-full space-y-12">

                {/* Header */}
                <header className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-[#3B82F6] rounded-xl flex items-center justify-center text-[#0B0B0B]">
                        <Shield size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black tracking-tight">Risk Detection</h1>
                        <p className="text-[#666] text-sm font-medium">Real-time system monitoring and alert analysis.</p>
                    </div>
                </header>

                {/* KPI Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                    {kpiData.map((kpi, i) => (
                        <RiskKPICard key={i} {...kpi} />
                    ))}
                </div>

                {/* Filter Tabs */}
                <div className="bg-[#121212] p-2 rounded-2xl inline-flex gap-2 border border-[#222]">
                    {[
                        { id: 'all', label: 'All Risks', icon: LayoutDashboard },
                        { id: 'orders', label: 'Order Risks', icon: Truck },
                        { id: 'inventory', label: 'Inventory Risks', icon: Boxes }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-3 px-8 py-3 rounded-xl text-[12px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id
                                ? 'bg-[#3B82F6] text-[#0B0B0B] shadow-[0_0_20px_rgba(59,130,246,0.3)]'
                                : 'text-[#666] hover:text-white hover:bg-[#1A1A1A]'
                                }`}
                        >
                            <tab.icon size={16} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                    {/* Left side (larger area): Risk Analysis graph or monitoring panel */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-[#121212] border border-[#222] rounded-[40px] p-10 flex flex-col min-h-[600px]">
                            <div className="flex items-center justify-between mb-12">
                                <h3 className="text-[13px] font-black uppercase tracking-[0.3em]">Operational Risk Analysis</h3>
                                <Activity size={18} className="text-[#666]" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 flex-1">
                                <div className="flex flex-col items-center justify-center">
                                    <h4 className="text-[11px] font-bold text-[#666] uppercase tracking-widest mb-6">Aggregate Risk Score</h4>
                                    <RiskAnalysisGauge score={liveRisk.riskScore} />
                                </div>
                                <div className="flex flex-col">
                                    <h4 className="text-[11px] font-bold text-[#666] uppercase tracking-widest mb-6">Geographic Risk Distribution</h4>
                                    <div className="flex-1 min-h-[300px] rounded-3xl overflow-hidden border border-[#222]">
                                        <RiskMap risks={allRisks} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 24H Trajectory Analytics Section */}
                        <div className="bg-[#121212] border border-[#222] rounded-[40px] p-10 overflow-hidden">
                            <div className="flex items-center justify-between mb-10">
                                <h3 className="text-[16px] font-black uppercase tracking-[0.2em]">24H Risk Trajectory</h3>
                                <div className="flex items-center gap-4">
                                    <span className="text-[9px] text-[#444] font-black uppercase tracking-widest flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 bg-[#3B82F6] rounded-full" />
                                        Operational Intelligence
                                    </span>
                                </div>
                            </div>
                            <div className="h-[300px] w-full">
                                <RiskTrajectoryChart data={riskHistoryData} />
                            </div>
                        </div>
                    </div>

                    {/* Right side (smaller area): All Risks list with active alerts */}
                    <div className="lg:col-span-1">
                        <div className="bg-[#121212] border border-[#222] rounded-[40px] px-6 py-10 min-h-[500px]">
                            <div className="flex items-center justify-between mb-10">
                                <div>
                                    <h3 className="text-[18px] font-black capitalize flex items-center gap-3">
                                        {activeTab === 'inventory' && <Boxes className="text-[#3B82F6]" />}
                                        {activeTab === 'orders' && <Truck className="text-[#3B82F6]" />}
                                        {activeTab === 'all' && <Shield className="text-[#3B82F6]" />}
                                        {activeTab.replace('_', ' ')} Risks
                                    </h3>
                                    <p className="text-[12px] text-[#666] font-medium mt-1">
                                        {activeTab === 'inventory' ? 'Stock and Inventory alerts' : 'Active system and operational threats'}
                                    </p>
                                </div>
                                <span className="text-[10px] bg-[#3B82F6]/10 text-[#3B82F6] px-3 py-1 rounded-full font-black tracking-widest uppercase">
                                    {activeTab === 'inventory' ? inventoryRisks.length : (activeTab === 'orders' ? orderRisks.length : (allRisks ? allRisks.length : 0))} Active
                                </span>
                            </div>

                            <div className="space-y-4">
                                {activeTab === 'inventory' && inventoryRisks.map((risk, i) => {
                                    const getRiskStr = (level) => {
                                        if (level === 'Low') return { color: '#22C55E' };
                                        if (level === 'Medium') return { color: '#3B82F6' };
                                        if (level === 'High') return { color: '#3B82F6' };
                                        if (level === 'Critical') return { color: '#EF4444' };
                                        return { color: '#EF4444' };
                                    };
                                    const style = getRiskStr(risk.risk_level || risk.riskLevel);

                                    return (
                                        <div
                                            key={i}
                                            onClick={() => handleRiskClick(risk)}
                                            className={`bg-[#0B0B0B] border border-[#222] rounded-3xl p-4 flex items-center justify-between group transition-all cursor-pointer hover:border-[#3B82F6]/30`}
                                            style={{ borderColor: '#222' }}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 shrink-0 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${style.color}15`, color: style.color, borderColor: `${style.color}30`, borderWidth: '1px' }}>
                                                    <AlertTriangle size={18} />
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="font-bold text-white mb-0.5 uppercase tracking-wider text-[11px] leading-tight">
                                                        <span className="block opacity-60 text-[9px] mb-0.5">{risk.risk_type || 'INVENTORY RISK'}</span>
                                                        <span className="truncate block">{risk.product?.product_name || risk.item || 'Generic Asset'}</span>
                                                    </h4>
                                                    <p className="text-[11px] text-[#666] line-clamp-2 leading-relaxed">{risk.reason || `Only ${risk.remaining} units remaining`}</p>
                                                    {risk.suggested_action && <p className="text-[10px] text-[#3B82F6] mt-1 tracking-wider uppercase font-bold">Action: {risk.suggested_action}</p>}
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end gap-2 ml-4 shrink-0">
                                                <div className="px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5" style={{ backgroundColor: `${style.color}15`, color: style.color }}>
                                                    <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: style.color }} />
                                                    {risk.risk_level || risk.riskLevel}
                                                </div>
                                                <div className="text-lg font-black text-white">{parseFloat(risk.risk_score || 0).toFixed(1)} <span className="text-[9px] text-[#444] font-bold">/10</span></div>
                                            </div>
                                        </div>
                                    );
                                })}

                                {activeTab === 'orders' && (
                                    <div className="bg-[#0B0B0B] border border-[#222] rounded-3xl overflow-hidden overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="border-b border-[#222] bg-[#121212]">
                                                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-[#888]">Order ID</th>
                                                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-[#888]">Risk Level</th>
                                                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-[#888]">Risk Score</th>
                                                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-[#888]">Delay Prob.</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {orderRisks.length > 0 ? orderRisks.map((risk, i) => {
                                                    const getRiskStr = (level) => {
                                                        const l = (level || 'Low').toLowerCase();
                                                        if (l === 'low') return { color: '#22C55E' };
                                                        if (l === 'medium') return { color: '#3B82F6' };
                                                        if (l === 'high') return { color: '#3B82F6' };
                                                        if (l === 'critical' || l === 'severe') return { color: '#EF4444' };
                                                        return { color: '#888' };
                                                    };
                                                    const style = getRiskStr(risk.risk_level);
                                                    
                                                    // Shorten the reference_id if it's a UUID
                                                    let displayId = risk.reference_id || `ID-${risk.id?.slice(0, 8)}`;
                                                    if (displayId.length > 15) {
                                                        displayId = `ORD-${displayId.substring(0, 8).toUpperCase()}`;
                                                    }

                                                    return (
                                                        <tr
                                                            key={i}
                                                            onClick={() => handleRiskClick(risk)}
                                                            className="border-b border-[#222] last:border-0 hover:bg-[#121212] transition-colors cursor-pointer"
                                                        >
                                                            <td className="px-6 py-4">
                                                                <span className="font-bold text-white tracking-wide whitespace-nowrap">{displayId}</span>
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest whitespace-nowrap" style={{ backgroundColor: `${style.color}15`, color: style.color }}>
                                                                    <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: style.color }} />
                                                                    {risk.risk_level || 'LOW'}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                <span className="font-black whitespace-nowrap" style={{ color: style.color }}>{parseFloat(risk.risk_score || 0).toFixed(1)} <span className="text-[10px] text-[#666]">/10</span></span>
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                <div className="flex items-center gap-2">
                                                                    <TrendingUp size={14} className={parseFloat(risk.delay_probability) > 50 ? "text-blue-500" : "text-emerald-500"} />
                                                                    <span className="font-bold text-white">{parseFloat(risk.delay_probability || 0).toFixed(0)}%</span>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                }) : (
                                                    <tr>
                                                        <td colSpan="3" className="px-6 py-8 text-center text-[#666] text-sm font-medium">No order risks detected in the system.</td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {activeTab === 'all' && (
                                    <div className="space-y-12">
                                        {/* 🔹 Inventory Risks Section */}
                                        <div className="bg-[#0B0B0B] border border-[#222] rounded-3xl overflow-hidden">
                                            <div className="px-6 py-5 border-b border-[#222] bg-[#121212]/50 flex items-center gap-3">
                                                <Boxes size={18} className="text-[#3B82F6]" />
                                                <h4 className="text-[14px] font-black uppercase tracking-widest text-white">Live Inventory Risks</h4>
                                            </div>
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left border-collapse">
                                                    <thead>
                                                        <tr className="border-b border-[#222] bg-[#121212]">
                                                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#555]">Asset</th>
                                                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#555]">Stock</th>
                                                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#555]">Threshold</th>
                                                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#555]">Severity</th>
                                                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#555]">Impact</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {allRisks.filter(r => r.module === 'INVENTORY').length > 0 ? (
                                                            allRisks.filter(r => r.module === 'INVENTORY').map((risk, i) => {
                                                                const level = (risk.risk_level || 'Low').toLowerCase();
                                                                const color = level === 'critical' ? '#EF4444' : (level === 'high' ? '#3B82F6' : '#3B82F6');
                                                                return (
                                                                    <tr key={i} onClick={() => handleRiskClick(risk)} className="border-b border-[#222] last:border-0 hover:bg-[#121212] transition-colors cursor-pointer group">
                                                                        <td className="px-6 py-4"><span className="font-bold text-white uppercase tracking-wider">{risk.product?.product_name || 'Generic Asset'}</span></td>
                                                                        <td className="px-6 py-4"><span className="font-mono text-white/80">{risk.stock || 0}</span></td>
                                                                        <td className="px-6 py-4"><span className="text-[#444] font-bold">{risk.threshold || 10}</span></td>
                                                                        <td className="px-6 py-4">
                                                                            <div className="inline-flex items-center gap-2 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest" style={{ backgroundColor: `${color}15`, color }}>
                                                                                 {level}
                                                                            </div>
                                                                        </td>
                                                                        <td className="px-6 py-4"><p className="text-[11px] text-[#666] line-clamp-1 group-hover:text-white">{risk.reason}</p></td>
                                                                    </tr>
                                                                );
                                                            })
                                                        ) : (
                                                            <tr><td colSpan="5" className="px-6 py-8 text-center text-[#444] text-[11px] font-bold uppercase tracking-widest">No Inventory Risks Detected</td></tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>

                                        {/* 🔹 Order Risks Section */}
                                        <div className="bg-[#0B0B0B] border border-[#222] rounded-3xl overflow-hidden">
                                            <div className="px-6 py-5 border-b border-[#222] bg-[#121212]/50 flex items-center gap-3">
                                                <Truck size={18} className="text-[#3B82F6]" />
                                                <h4 className="text-[14px] font-black uppercase tracking-widest text-white">Live Order Risks</h4>
                                            </div>
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left border-collapse">
                                                    <thead>
                                                        <tr className="border-b border-[#222] bg-[#121212]">
                                                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#555]">Order ID</th>
                                                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#555]">Delay (Est)</th>
                                                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#555]">Score</th>
                                                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#555]">Severity</th>
                                                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#555]">Intelligence</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {allRisks.filter(r => r.module === 'ORDERS').length > 0 ? (
                                                            allRisks.filter(r => r.module === 'ORDERS').map((risk, i) => {
                                                                const level = (risk.risk_level || 'Low').toLowerCase();
                                                                const color = level === 'critical' ? '#EF4444' : (level === 'high' ? '#3B82F6' : '#3B82F6');
                                                                return (
                                                                    <tr key={i} onClick={() => handleRiskClick(risk)} className="border-b border-[#222] last:border-0 hover:bg-[#121212] transition-colors cursor-pointer group">
                                                                        <td className="px-6 py-4"><span className="font-bold text-white uppercase tracking-wider">{risk.reference_id || 'Unknown'}</span></td>
                                                                        <td className="px-6 py-4"><span className="font-mono text-white/80">{risk.delay || 0} Days</span></td>
                                                                        <td className="px-6 py-4 text-[#3B82F6] font-black">{parseFloat(risk.risk_score || 0).toFixed(1)}</td>
                                                                        <td className="px-6 py-4">
                                                                            <div className="inline-flex items-center gap-2 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest" style={{ backgroundColor: `${color}15`, color }}>
                                                                                 {level}
                                                                            </div>
                                                                        </td>
                                                                        <td className="px-6 py-4"><p className="text-[11px] text-[#666] line-clamp-1 group-hover:text-white">{risk.reason}</p></td>
                                                                    </tr>
                                                                );
                                                            })
                                                        ) : (
                                                            <tr><td colSpan="5" className="px-6 py-8 text-center text-[#444] text-[11px] font-bold uppercase tracking-widest">No Order Risks Detected</td></tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}