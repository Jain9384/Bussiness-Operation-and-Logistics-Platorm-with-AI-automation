import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  ShieldAlert, 
  CheckCircle, 
  Activity,
  ChevronRight,
  ExternalLink,
  Cpu
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5002';


const MetricBar = ({ label, value, color }) => {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-xs">
        <span className="text-white/60 font-medium">{label}</span>
        <span className="text-white font-bold">{value}%</span>
      </div>
      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ 
            backgroundColor: color,
            boxShadow: `0 0 10px ${color}40`
          }}
        />
      </div>
    </div>
  );
};

const RiskItem = ({ alert }) => {
  const getStatusColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return '#EF4444'; // Red
      case 'high': return '#3B82F6'; // Yellow/Orange
      default: return '#3B82F6'; // Blue
    }
  };

  const statusColor = getStatusColor(alert.severity);
  const timeAgo = alert.created_at ? new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-start gap-4 group hover:bg-white/10 transition-all duration-300"
    >
      <div className="mt-1.5 w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: statusColor, boxShadow: `0 0 8px ${statusColor}` }} />
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start gap-2">
          <h4 className="text-[12px] font-black text-white truncate group-hover:text-blue-400 transition-colors uppercase tracking-tight">{alert.title}</h4>
          <span className="text-[10px] text-white/40 flex items-center gap-1 whitespace-nowrap">
            <Activity size={10} />
            {timeAgo}
          </span>
        </div>
        <p className="text-[11px] text-white/50 mt-1 leading-relaxed line-clamp-1">{alert.description}</p>
      </div>
    </motion.div>
  );
};

const SummaryRow = ({ label, value, color, isPercentage }) => (
  <div className="flex justify-between items-center py-4 border-b border-white/5 last:border-0">
    <span className="text-sm text-white/50">{label}</span>
    <span className="text-sm font-bold tracking-tight" style={{ color: color || '#FFFFFF' }}>
      {value}{isPercentage ? '%' : ''}
    </span>
  </div>
);

const OperationalIntelligence = ({ data, connected }) => {
  const navigate = useNavigate();
  const { bottlenecks, riskAlerts, summary, timestamp } = data || {};

  const [liveSummary, setLiveSummary] = useState(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    
    socket.on('summary_update', (payload) => {
      setLiveSummary([
        { label: 'Pending Orders', value: payload.pending || '0', color: '#FFFFFF' },
        { label: 'In Transit', value: payload.inTransit || '0', color: '#60A5FA' },
        { label: 'Completed Today', value: payload.completed || '0', color: '#34D399' },
        { label: 'Inventory Alerts', value: payload.inventoryAlerts || '0', color: payload.inventoryAlerts > 0 ? '#F87171' : '#34D399' },
        { label: 'Avg. Delivery Time', value: payload.avgDelivery || 'N/A', color: '#A78BFA' },
        { label: 'Customer Satisfaction', value: payload.satisfaction || '0', isPercentage: true, color: '#FBBF24' }
      ]);
    });

    return () => {
      socket.off('summary_update');
      socket.disconnect();
    };
  }, []);

  // Metrics remain mapped for UI consistency
  const metrics = [
    { label: 'Order Processing', value: bottlenecks?.orderProcessing || 94, color: '#3B82F6' },
    { label: 'Inventory Sync', value: bottlenecks?.inventorySync || 88, color: '#3B82F6' },
    { label: 'Delivery Routing', value: bottlenecks?.deliveryRouting || 96, color: '#10B981' },
    { label: 'API Response Time', value: bottlenecks?.apiResponseTime || 82, color: '#8B5CF6' }
  ];

  // If live socket data exists, use it. Otherwise fallback to summary from props or spec defaults.
  const summaryItems = liveSummary || (summary && summary.length > 0 ? summary : [
    { label: 'Pending Orders', value: '12', color: '#FFFFFF' },
    { label: 'In Transit', value: '3', color: '#60A5FA' },
    { label: 'Completed Today', value: '18', color: '#34D399' },
    { label: 'Inventory Alerts', value: '5', color: '#F87171' },
    { label: 'Avg. Delivery Time', value: '2.4h', color: '#A78BFA' },
    { label: 'Customer Satisfaction', value: '96', isPercentage: true, color: '#FBBF24' }
  ]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4">
      {/* 1. Bottleneck Detection */}
      <div className="bg-[#131212] p-8 rounded-[2rem] border border-white/5 shadow-2xl flex flex-col h-full relative overflow-hidden group">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-xl font-black text-white tracking-tight uppercase">Bottleneck Detection</h2>
            <p className="text-white/40 text-xs mt-1">System performance insights</p>
          </div>
          <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 group-hover:scale-110 transition-transform">
            <Cpu size={20} />
          </div>
        </div>

        <div className="space-y-6 flex-1">
          {/* Status Banner */}
          <div className="bg-green-500/5 border border-green-500/10 rounded-2xl p-5 mb-8">
            <div className="flex items-center gap-3 text-green-400 mb-2">
              <CheckCircle size={18} />
              <span className="font-bold text-sm">All Systems Operational</span>
            </div>
            <p className="text-[11px] text-green-400/60 leading-relaxed">
              Pipeline throughput is optimal. No critical delays detected in order processing or delivery routing.
            </p>
          </div>

          <div className="space-y-5">
            {metrics.map((m) => (
              <MetricBar key={m.label} {...m} />
            ))}
          </div>
        </div>

        <div className="mt-12 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Live connection active</span>
          </div>
          <div className="w-2 h-2 rounded-full bg-green-500/20 flex items-center justify-center">
            <div className="w-1 h-1 rounded-full bg-green-500" />
          </div>
        </div>
      </div>

      {/* 2. Risk Alerts */}
      <div className="bg-[#131212] p-8 rounded-[2rem] border border-white/5 shadow-2xl flex flex-col h-full group">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-xl font-black text-white tracking-tight uppercase">Risk Alerts</h2>
            <p className="text-white/40 text-xs mt-1">Active threat monitoring</p>
          </div>
          <div className="p-2 rounded-xl bg-blue-600/10 text-blue-400 group-hover:scale-110 transition-transform">
            <Shield size={20} />
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-black text-white italic">{riskAlerts?.totalAlerts || 3}</span>
            <span className="text-xs font-black text-white/20 uppercase tracking-[0.2em]">Active Alerts</span>
          </div>
        </div>

        <div className="space-y-4 flex-1 overflow-y-auto pr-1 custom-scrollbar">
          <AnimatePresence initial={false}>
            {(riskAlerts?.alerts?.length > 0 ? riskAlerts.alerts.slice(0, 3) : [
              { alert_id: 1, title: 'LOW STOCK: ENGINE GEARS', description: 'Stock below minimum threshold', severity: 'critical', created_at: new Date(Date.now() - 12 * 60000) },
              { alert_id: 2, title: 'DELIVERY DELAY: ORD-1847', description: 'ETA exceeded by 2 hours', severity: 'high', created_at: new Date(Date.now() - 34 * 60000) },
              { alert_id: 3, title: 'SUPPLIER RESPONSE PENDING', description: 'Awaiting confirmation from vendor', severity: 'medium', created_at: new Date(Date.now() - 60 * 60000) }
            ]).map((alert) => (
              <RiskItem key={alert.alert_id} alert={alert} />
            ))}
          </AnimatePresence>
        </div>

        <button 
          onClick={() => navigate('/dashboard/risks')}
          className="w-full mt-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-[1.2rem] text-xs font-black text-white uppercase tracking-widest transition-all flex items-center justify-center gap-2 group"
        >
          View All Risks
          <ExternalLink size={14} className="text-white/40 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </button>
      </div>

      {/* 3. Operational Summary */}
      <div className="bg-[#131212] p-8 rounded-[2rem] border border-white/5 shadow-2xl h-full flex flex-col">
        <div className="mb-8">
          <h2 className="text-xl font-black text-white tracking-tight uppercase">Operational Summary</h2>
          <p className="text-white/40 text-xs mt-1">Today's key metrics</p>
        </div>

        <div className="flex-1">
          {summaryItems.map((item) => (
            <SummaryRow key={item.label} {...item} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default OperationalIntelligence;
