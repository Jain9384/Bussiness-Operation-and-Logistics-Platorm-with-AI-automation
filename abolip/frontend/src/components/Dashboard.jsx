import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { analyticsAPI, alertsAPI, shipmentsAPI, decisionsAPI, imagesAPI } from '../services/api';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444'];

const StatCard = ({ label, value, sub, color = '#2563eb' }) => (
  <div style={{
    background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12,
    padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
  }}>
    <p style={{ color: '#6b7280', fontSize: 13, margin: 0 }}>{label}</p>
    <p style={{ color, fontSize: 28, fontWeight: 700, margin: '4px 0 2px' }}>{value}</p>
    {sub && <p style={{ color: '#9ca3af', fontSize: 12, margin: 0 }}>{sub}</p>}
  </div>
);

const MOCK_TREND = Array.from({ length: 14 }, (_, i) => ({
  day: `Day ${i + 1}`,
  onTime: Math.round(85 + Math.random() * 10),
  delayed: Math.round(5 + Math.random() * 8),
  cost: Math.round(2400 + Math.random() * 800),
}));

export default function Dashboard() {
  const [kpi, setKpi] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [shipments, setShipments] = useState({ total: 0, at_risk: 0, shipments: [] });
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    toast.loading('Uploading Image to Storage MVP...', { id: 'img-upload' });
    try {
      const res = await imagesAPI.upload(file, 'pod');
      toast.success(`Upload success! File: ${res.filename}`, { id: 'img-upload' });
    } catch (err) {
      toast.error('Image upload failed', { id: 'img-upload' });
    } finally {
      setUploading(false);
      e.target.value = null; // Reset input
    }
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [kpiData, alertData, shipData, decData] = await Promise.all([
        analyticsAPI.kpi(30),
        alertsAPI.active(),
        shipmentsAPI.live(),
        decisionsAPI.history(5),
      ]);
      setKpi(kpiData);
      setAlerts(alertData.alerts || []);
      setShipments(shipData);
      setDecisions(decData.decisions || []);
    } catch (e) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 30000); // refresh every 30s

    // Connect to Event Broker WebSockets for Real-Time Intelligence
    const socket = io('http://localhost:5005');
    socket.on('logistics_events', (event) => {
      console.log('Real-Time WebSocket Event Received:', event);
      toast(`⚡ Live Event: ${event.payload?.event || 'Update Received'}`, {
        style: { background: '#1e3a5f', color: '#fff' },
      });
      fetchAll(); // Auto-refresh dashboard data
    });

    return () => {
      clearInterval(interval);
      socket.disconnect();
    };
  }, []);

  const triggerScenario = async () => {
    toast.loading('AGI Core processing Chennai weather scenario...', { duration: 3000 });
    try {
      await decisionsAPI.trigger({
        objective: 'Mitigate delivery disruption due to heavy rainfall in Chennai corridor',
        trigger_event: 'heavy_rainfall',
        region: 'Chennai',
        weather_severity: 0.91,
        traffic_index: 0.78,
        active_shipments: 34,
        candidate_routes: [
          { route_id: 'R001', name: 'NH-48 Direct', duration_min: 240, base_cost: 4800, risk_score: 0.8 },
          { route_id: 'R002', name: 'SH-48 Inland', duration_min: 280, base_cost: 5500, risk_score: 0.2 },
          { route_id: 'R003', name: 'ECR Bypass', duration_min: 310, base_cost: 5100, risk_score: 0.6 },
        ],
        affected_customers: [{ name: 'TechCorp Chennai', phone: '+919999999999' }],
      });
      toast.success('AGI decision completed!');
      fetchAll();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const riskColor = (level) =>
    ({ critical: '#ef4444', high: '#f59e0b', moderate: '#3b82f6', low: '#10b981' }[level] || '#6b7280');

  return (
    <div style={{ fontFamily: 'Inter, Arial, sans-serif', background: '#f8fafc', minHeight: '100vh', padding: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#1e3a5f' }}>
            🧠 ABOLIP — AGI Logistics Intelligence
          </h1>
          <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: 14 }}>
            Level-5 Autonomous Operations Platform
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <label style={{
            background: '#fff', color: '#1e3a5f', border: '1px solid #1e3a5f', borderRadius: 8,
            padding: '10px 20px', cursor: 'pointer', fontSize: 14, fontWeight: 600,
            opacity: uploading ? 0.7 : 1
          }}>
            📸 Upload PoD Image
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} disabled={uploading} />
          </label>
          <button onClick={triggerScenario} style={{
            background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: 8,
            padding: '10px 20px', cursor: 'pointer', fontSize: 14, fontWeight: 600
          }}>
            🌧️ Simulate Chennai Rain
          </button>
        </div>
      </div>

      {loading && <p style={{ color: '#6b7280' }}>Loading dashboard...</p>}

      {/* KPI Cards */}
      {kpi && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
          <StatCard label="On-Time Rate" value={`${(kpi.on_time_rate * 100).toFixed(1)}%`} sub="Last 30 days" color="#10b981" />
          <StatCard label="Avg Cost / Delivery" value={`₹${kpi.avg_cost_per_delivery_inr?.toLocaleString()}`} sub="INR" color="#2563eb" />
          <StatCard label="AGI Decisions Made" value={kpi.agi_decisions_made} sub={`Avg confidence: ${(kpi.avg_decision_confidence * 100).toFixed(0)}%`} color="#7c3aed" />
          <StatCard label="Cost Savings" value={`₹${(kpi.cost_savings_inr / 1000).toFixed(0)}K`} sub="This month" color="#059669" />
        </div>
      )}

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* Trend chart */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 20, border: '1px solid #e5e7eb' }}>
          <h3 style={{ margin: '0 0 16px', color: '#1e3a5f', fontSize: 15 }}>Delivery Performance (14-day)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={MOCK_TREND}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="onTime" stroke="#10b981" name="On-Time %" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="delayed" stroke="#ef4444" name="Delayed" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Risk donut */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 20, border: '1px solid #e5e7eb' }}>
          <h3 style={{ margin: '0 0 16px', color: '#1e3a5f', fontSize: 15 }}>Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Low', value: 18 },
                  { name: 'Moderate', value: 9 },
                  { name: 'High', value: 5 },
                  { name: 'Critical', value: 2 },
                ]}
                cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                dataKey="value"
              >
                {['#10b981', '#3b82f6', '#f59e0b', '#ef4444'].map((c, i) => (
                  <Cell key={i} fill={c} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Alerts + Decisions Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Active Alerts */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 20, border: '1px solid #e5e7eb' }}>
          <h3 style={{ margin: '0 0 16px', color: '#1e3a5f', fontSize: 15 }}>
            ⚠️ Active Risk Alerts ({alerts.length})
          </h3>
          {alerts.length === 0 && <p style={{ color: '#9ca3af' }}>No active alerts</p>}
          {alerts.map((a, i) => (
            <div key={i} style={{
              borderLeft: `4px solid ${riskColor(a.risk_level)}`,
              padding: '10px 14px', marginBottom: 10, background: '#f9fafb', borderRadius: '0 8px 8px 0'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong style={{ color: '#1f2937', fontSize: 14 }}>{a.region}</strong>
                <span style={{
                  background: riskColor(a.risk_level), color: '#fff',
                  borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 700,
                  textTransform: 'uppercase'
                }}>{a.risk_level}</span>
              </div>
              <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: 12 }}>
                Delay prob: {(a.delay_probability * 100).toFixed(0)}% | Weather: {a.weather?.condition}
              </p>
            </div>
          ))}
        </div>

        {/* Recent Decisions */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 20, border: '1px solid #e5e7eb' }}>
          <h3 style={{ margin: '0 0 16px', color: '#1e3a5f', fontSize: 15 }}>
            🧠 Recent AGI Decisions
          </h3>
          {decisions.length === 0 && <p style={{ color: '#9ca3af' }}>No decisions yet. Click Simulate to trigger one.</p>}
          {decisions.map((d, i) => (
            <div key={i} style={{
              borderBottom: '1px solid #f3f4f6', paddingBottom: 12, marginBottom: 12
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <p style={{ margin: 0, fontSize: 13, color: '#1f2937', fontWeight: 500 }}>
                  {d.business_objective?.substring(0, 60)}...
                </p>
                <span style={{
                  background: '#ede9fe', color: '#7c3aed',
                  borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', marginLeft: 8
                }}>
                  {(d.confidence_score * 100).toFixed(0)}% conf
                </span>
              </div>
              <p style={{ margin: '4px 0 0', color: '#9ca3af', fontSize: 11 }}>
                {d.trigger_event} • {new Date(d.created_at).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
