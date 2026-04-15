import React, { useState, useEffect, useCallback } from 'react';
import { employeeAPI } from '../../services/employeeService';
import {
    Users, Search, Filter, Check, Building, MapPin,
    Sparkles, Edit, ClipboardList, TrendingUp, Clock,
    ShieldAlert, Zap, X, ChevronRight, UserPlus, Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AddEditEmployeeModal from './AddEditEmployeeModal';
import AssignmentHistoryModal from './AssignmentHistoryModal';

export default function EmployeeList() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const [stats, setStats] = useState(null);
    const [insightsEmployee, setInsightsEmployee] = useState(null);
    const [insights, setInsights] = useState(null);
    const [insightsLoading, setInsightsLoading] = useState(false);
    const [showAddEditModal, setShowAddEditModal] = useState(false);
    const [showAssignmentModal, setShowAssignmentModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    const fetchStats = async () => {
        try {
            const response = await employeeAPI.getStats();
            setStats(response.data.data);
        } catch (err) { console.error('Error fetching stats:', err); }
    };

    const fetchEmployees = useCallback(async () => {
        try {
            setLoading(true);
            const params = {
                search: searchTerm,
                status: statusFilter === 'all' ? '' : statusFilter,

                limit: 100
            };
            const response = await employeeAPI.searchEmployees(params);
            setEmployees(response.data.data);
        } catch (err) { console.error('Error fetching employees:', err); } finally { setLoading(false); }
    }, [searchTerm, statusFilter]);

    useEffect(() => {
        fetchEmployees();
        fetchStats();
    }, [fetchEmployees]);

    const handleToggleAvailability = async (employee) => {
        const next = employee.availability_status === 'available' ? 'busy' : 'available';
        try {
            await employeeAPI.updateAvailability(employee.employee_id, next);
            fetchEmployees();
        } catch (err) { console.error('Error updating availability:', err); }
    };

    const handleViewInsights = async (employee) => {
        setInsightsEmployee(employee);
        setInsightsLoading(true);
        try {
            const response = await employeeAPI.getInsights(employee.employee_id);
            setInsights(response.data.data);
        } catch (err) { console.error('Error fetching insights:', err); setInsights(null); } finally { setInsightsLoading(false); }
    };

    const handleEdit = (employee) => { setSelectedEmployee(employee); setShowAddEditModal(true); };
    const handleViewAssignments = (employee) => { setSelectedEmployee(employee); setShowAssignmentModal(true); };

    const getInitials = (f, l) => `${f?.[0] || ''}${l?.[0] || ''}`;

    return (
        <div className="space-y-10 font-['Poppins'] animate-in fade-in duration-700">
            {/* ── Header ── */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/[0.05]">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6]">
                        <Users size={24} />
                    </div>
                    <div>
                        <h1 className="text-[28px] font-semibold text-white mb-1">Personnel Matrix</h1>
                        <p className="text-[14px] text-[#A0A0A0]">Intelligence-driven workforce deployment and analytics</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => { setSelectedEmployee(null); setShowAddEditModal(true); }}
                        className="bg-[#3B82F6] text-black px-6 py-3 rounded-[12px] font-semibold text-[14px] flex items-center gap-2 shadow-lg shadow-[#3B82F6]/10"
                    >
                        <UserPlus size={18} />
                        Enroll Personnel
                    </motion.button>
                </div>
            </header>

            {/* ── KPI Grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total Personnel', value: stats?.total_employees ?? employees.length, icon: Users },
                    { label: 'Active Roster', value: stats?.active_now ?? 0, icon: Check },
                    { label: 'Efficiency', value: `${((stats?.avg_performance_score ?? 0.85) * 100).toFixed(0)}%`, icon: Target },
                    { label: 'At Risk', value: stats?.high_risk_employees ?? 0, icon: ShieldAlert, highlight: (stats?.high_risk_employees > 0) }
                ].map((kpi, idx) => (
                    <div key={idx} className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] p-4 shadow-xl relative overflow-hidden group">
                        <div className="flex items-center justify-between mb-2">
                            <div className={`w-10 h-10 rounded-full ${kpi.highlight ? 'bg-red-500/10 text-red-500' : 'bg-[#3B82F6]/10 text-[#3B82F6]'} flex items-center justify-center group-hover:bg-[#3B82F6] group-hover:text-black transition-all duration-300`}>
                                <kpi.icon size={20} />
                            </div>
                        </div>
                        <div>
                            <div className="text-[11px] text-[#A0A0A0] font-medium mb-0.5 uppercase tracking-widest">{kpi.label}</div>
                            <div className={`text-[24px] font-semibold tracking-tight ${kpi.highlight ? 'text-red-500' : 'text-white'}`}>{kpi.value}</div>
                        </div>
                        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#3B82F6]/20 to-transparent" />
                    </div>
                ))}
            </div>

            {/* ── Operations Hub ── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Filters */}
                <aside className="lg:col-span-3 space-y-6">
                    <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] p-6 shadow-xl space-y-8">
                        <div className="space-y-3">
                            <label className="text-[12px] text-[#A0A0A0] font-semibold uppercase tracking-widest ml-1">Personnel Search</label>
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0]" size={16} />
                                <input
                                    type="text"
                                    placeholder="Enter identifier..."
                                    className="w-full bg-[#0F0F0F] border border-white/[0.05] rounded-[10px] pl-11 pr-4 py-2.5 text-[13px] text-white outline-none focus:border-[#3B82F6]/30 transition-all"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onBlur={fetchEmployees}
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <label className="text-[12px] text-[#A0A0A0] font-semibold uppercase tracking-widest ml-1">Status Filters</label>
                            <div className="flex flex-col gap-2">
                                {[
                                    { id: 'all', label: 'All Status' },
                                    { id: 'active', label: 'Active' },
                                    { id: 'inactive', label: 'Inactive' },
                                    { id: 'on_leave', label: 'On Leave' },
                                    { id: 'terminated', label: 'Terminated' }
                                ].map(status => (
                                    <button
                                        key={status.id}
                                        onClick={() => setStatusFilter(status.id)}
                                        className={`px-4 py-2.5 rounded-[10px] text-[12px] font-medium text-left transition-all ${statusFilter === status.id ? 'bg-[#3B82F6]/20 border border-[#3B82F6]/50 text-[#3B82F6]' : 'bg-white/[0.02] border border-white/[0.05] text-[#A0A0A0] hover:text-white'}`}
                                    >
                                        {status.label}
                                    </button>
                                ))}
                            </div>
                        </div>


                    </div>
                </aside>

                {/* Grid */}
                <main className="lg:col-span-9">
                    {loading ? (
                        <div className="h-[400px] flex items-center justify-center bg-[#1A1A1A] border border-white/[0.05] rounded-[18px]">
                            <div className="w-10 h-10 border-2 border-[#3B82F6]/20 border-t-[#3B82F6] rounded-full animate-spin" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <AnimatePresence>
                                {employees.map((employee, idx) => (
                                    <motion.div
                                        key={employee.employee_id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] p-6 shadow-xl relative overflow-hidden group hover:border-[#3B82F6]/30 transition-all flex flex-col"
                                    >
                                        <div className="flex items-center gap-4 mb-6">
                                            <div className="w-16 h-16 rounded-[14px] bg-[#0F0F0F] border border-white/[0.05] flex items-center justify-center text-[20px] font-bold text-[#3B82F6] shadow-inner relative">
                                                {getInitials(employee.first_name, employee.last_name)}
                                                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-4 border-[#1A1A1A] ${employee.availability_status === 'available' ? 'bg-emerald-500' : 'bg-[#444]'}`} />
                                            </div>
                                            <div>
                                                <div className="text-[11px] font-bold text-[#444] uppercase tracking-widest">{employee.employee_code}</div>
                                                <h4 className="text-[16px] font-semibold text-white truncate">{employee.first_name} {employee.last_name}</h4>
                                                <div className="flex items-center gap-2">
                                                    <div className="text-[11px] font-semibold text-[#3B82F6] uppercase tracking-widest">{employee.job_title}</div>
                                                    {employee.status !== 'active' && (
                                                        <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${employee.status === 'inactive' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                                                                employee.status === 'on_leave' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                                                                    'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                                                            }`}>
                                                            {employee.status}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-3 flex-1">
                                            <div className="flex items-center gap-3 text-[#A0A0A0] text-[12px] font-medium">
                                                <Building size={14} className="text-[#444]" />
                                                {employee.department} Unit
                                            </div>
                                            <div className="flex items-center gap-3 text-[#A0A0A0] text-[12px] font-medium">
                                                <MapPin size={14} className="text-[#444]" />
                                                {employee.work_location || 'Field Deployed'}
                                            </div>
                                            {employee.salary && (
                                                <div className="flex items-center gap-3 text-[#3B82F6] text-[12px] font-medium mt-1">
                                                    <span className="text-[#444] font-semibold tracking-wider">₹</span>
                                                    {parseFloat(employee.salary).toLocaleString('en-IN')}
                                                </div>
                                            )}
                                        </div>

                                        <div className="h-px bg-white/5 my-6" />

                                        <div className="flex items-center justify-between gap-4">
                                            <button
                                                onClick={() => handleToggleAvailability(employee)}
                                                disabled={employee.status === 'inactive' || employee.status === 'terminated'}
                                                className={`flex-1 h-10 rounded-[10px] text-[11px] font-bold uppercase tracking-widest transition-all ${employee.availability_status === 'available' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                                                        'bg-white/[0.02] border border-white/[0.1] text-[#444]'
                                                    } ${(employee.status === 'inactive' || employee.status === 'terminated') ? 'opacity-30 cursor-not-allowed' : 'hover:bg-emerald-500/20'}`}
                                            >
                                                {employee.status === 'inactive' ? 'Deactivated' :
                                                    employee.status === 'terminated' ? 'Terminated' :
                                                        employee.availability_status === 'available' ? 'Active' : 'Offline'}
                                            </button>
                                            <div className="flex gap-2">
                                                <button onClick={() => handleViewInsights(employee)} className="w-10 h-10 bg-white/[0.02] border border-white/[0.1] rounded-[10px] flex items-center justify-center text-[#3B82F6] hover:bg-[#3B82F6] hover:text-black transition-all">
                                                    <Sparkles size={16} />
                                                </button>
                                                <button onClick={() => handleEdit(employee)} className="w-10 h-10 bg-white/[0.02] border border-white/[0.1] rounded-[10px] flex items-center justify-center text-[#A0A0A0] hover:text-white transition-all">
                                                    <Edit size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </main>
            </div>

            {/* Insights Panel */}
            <AnimatePresence>
                {insightsEmployee && (
                    <div className="fixed inset-0 z-[100] flex justify-end">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setInsightsEmployee(null)} />
                        <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="relative w-full max-w-lg bg-[#111111] border-l border-white/5 shadow-2xl p-10 overflow-y-auto">
                            {/* Simplified Insights for Premium Look */}
                            <div className="flex items-center justify-between mb-12">
                                <div>
                                    <div className="text-[12px] font-bold text-[#3B82F6] uppercase tracking-widest mb-1">Intelligence Report</div>
                                    <h2 className="text-[24px] font-semibold text-white">{insightsEmployee.first_name} {insightsEmployee.last_name}</h2>
                                </div>
                            </div>

                            {!insightsLoading && insights && (
                                <div className="space-y-10">
                                    <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] p-6 space-y-6 shadow-2xl">
                                        <div className="flex items-center gap-4">
                                            <div className="text-[#3B82F6]"><TrendingUp size={32} /></div>
                                            <div>
                                                <div className="text-[18px] font-semibold text-white uppercase tracking-tight">{insights.performance_trend?.direction}</div>
                                                <div className="text-[11px] text-[#A0A0A0] font-medium uppercase tracking-widest">Personnel Efficiency Velocity</div>
                                            </div>
                                        </div>
                                        <div className="h-2 bg-[#0F0F0F] rounded-full overflow-hidden border border-white/5">
                                            <div
                                                className="h-full bg-gradient-to-r from-[#3B82F6]/50 to-[#3B82F6] shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                                                style={{ width: `${insights.efficiency_velocity || 80}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Operational Insight */}
                                    {insights.operational_insight && (
                                        <div className="bg-white/[0.02] border border-white/[0.05] rounded-[18px] p-6 space-y-3">
                                            <div className="text-[11px] font-bold text-[#3B82F6] uppercase tracking-[0.2em] flex items-center gap-2">
                                                <ClipboardList size={14} />
                                                Operational Insight
                                            </div>
                                            <p className="text-[13px] text-[#A0A0A0] leading-relaxed italic border-l-2 border-[#3B82F6]/30 pl-4 py-1">
                                                {insights.operational_insight}
                                            </p>
                                        </div>
                                    )}

                                    <div className="space-y-4">
                                        <div className="text-[11px] font-bold text-[#444] uppercase tracking-widest ml-2">Neural Recommendations</div>
                                        {insights.recommendations?.map((rec, i) => (
                                            <div key={i} className="p-5 rounded-[15px] bg-white/[0.02] border border-white/[0.05] text-[13px] text-[#A0A0A0] leading-relaxed flex items-start gap-4 transition-all hover:bg-white/[0.04] hover:border-[#3B82F6]/20">
                                                <div className="mt-1 text-[#3B82F6]"><Zap size={14} /></div>
                                                {rec.text}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Modals */}
            {showAddEditModal && <AddEditEmployeeModal employee={selectedEmployee} onClose={() => { setShowAddEditModal(false); setSelectedEmployee(null); }} onSuccess={() => { setShowAddEditModal(false); setSelectedEmployee(null); fetchEmployees(); }} />}
            {showAssignmentModal && selectedEmployee && <AssignmentHistoryModal employeeId={selectedEmployee.employee_id} employeeName={`${selectedEmployee.first_name} ${selectedEmployee.last_name}`} onClose={() => { setShowAssignmentModal(false); setSelectedEmployee(null); }} />}
        </div>
    );
}
