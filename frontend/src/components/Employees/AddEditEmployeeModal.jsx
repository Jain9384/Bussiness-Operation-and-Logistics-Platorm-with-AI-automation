import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../../services/employeeService';
import { X, UserPlus, Save, Briefcase, Contact, Phone, CreditCard, Clock, ShieldAlert } from 'lucide-react';

export default function AddEditEmployeeModal({ employee, onClose, onSuccess }) {
    const isEdit = !!employee;
    const [formData, setFormData] = useState({
        employee_code: '',
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        department: '',
        position: '',
        job_title: '',
        hire_date: '',
        emergency_contact_name: '',
        emergency_contact_phone: '',
        status: 'Active',
        employment_type: 'full_time',
        work_location: 'warehouse',
        shift_preference: 'morning',
        salary: '',
        hourly_rate: '',
        max_weekly_hours: '40',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);

    useEffect(() => {
        if (employee) {
            setFormData({
                employee_code: employee.employee_code ?? '',
                first_name: employee.first_name ?? '',
                last_name: employee.last_name ?? '',
                email: employee.email ?? '',
                phone: employee.phone ?? '',
                department: employee.department ?? '',
                position: employee.position ?? employee.role ?? '',
                job_title: employee.job_title ?? employee.role ?? '',
                hire_date: employee.hire_date ?? employee.joining_date ?? '',
                emergency_contact_name: employee.emergency_contact_name ?? '',
                emergency_contact_phone: employee.emergency_contact_phone ?? '',
                status: employee.status ?? 'Active',
                employment_type: employee.employment_type ?? 'full_time',
                work_location: employee.work_location ?? 'warehouse',
                shift_preference: employee.shift_preference ?? 'morning',
                salary: (employee.salary !== null && employee.salary !== undefined) ? String(employee.salary) : '',
                hourly_rate: employee.hourly_rate ?? '',
                max_weekly_hours: employee.max_weekly_hours ?? '40',
            });
        }
        // Lock body scroll when modal opens
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = ''; };
    }, [employee]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccessMsg(null);
        try {
            // Combine names for backend model compatibility
            const payload = {
                ...formData,
                name: formData.name || `${formData.first_name} ${formData.last_name}`.trim(),
                joining_date: formData.hire_date || undefined,
                // Ensure salary is sent as a number, not as an empty string
                salary: formData.salary !== '' ? parseFloat(formData.salary) : null,
            };

            let response;
            if (isEdit) {
                // Use UUID (id) for update, fall back to employee_id string
                const updateId = employee.id || employee.employee_id;
                console.log('[UPDATE] Sending PUT to employee ID:', updateId, 'payload:', payload);
                response = await employeeAPI.updateEmployee(updateId, payload);
                console.log('[UPDATE] Response:', response.data);
                setSuccessMsg(response.data?.message || 'Employee updated successfully');
                // Trigger success callback after brief delay so user sees the message
                setTimeout(() => {
                    if (onSuccess) onSuccess();
                    else onClose(true);
                }, 1200);
            } else {
                await employeeAPI.createEmployee(payload);
                if (onSuccess) onSuccess();
                else onClose(true);
            }
        } catch (err) {
            // Backend returns { success: false, message: '...' } or { error: { message: '...' } }
            const errMsg = err.response?.data?.message
                || err.response?.data?.error?.message
                || err.response?.data?.error
                || 'Error saving employee';
            setError(errMsg);
            console.error('[UPDATE] Error saving employee:', err.response?.data || err);
        } finally {
            setLoading(false);
        }
    };

    const renderField = (label, name, type = 'text', opts = {}) => (
        <div>
            <label className="text-[9px] font-bold text-[#666] uppercase tracking-[0.2em] mb-1.5 block">
                {label} {opts.required && <span className="text-[#3B82F6]">*</span>}
            </label>
            {opts.select ? (
                <select
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    className="w-full h-10 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg px-3 text-white text-[12px] font-medium focus:border-[#3B82F6]/50 outline-none transition-all appearance-none cursor-pointer"
                    disabled={opts.disabled}
                >
                    {opts.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
            ) : (
                <input
                    type={type}
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    className="w-full h-10 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg px-3 text-white text-[12px] font-medium focus:border-[#3B82F6]/50 outline-none transition-all placeholder:text-[#333]"
                    placeholder={opts.placeholder}
                    required={opts.required}
                    disabled={opts.disabled}
                />
            )}
        </div>
    );

    return (
        /* ── OVERLAY ── */
        <div
            className="fixed inset-0 z-[1000] flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)' }}
            onClick={(e) => { if (e.target === e.currentTarget) onClose(false); }}
        >
            {/* ── MODAL CONTAINER ── */}
            <div
                className="bg-[#121212] border border-[#2A2A2A] rounded-2xl w-[90%] max-w-[850px] max-h-[80vh] overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.7)] flex flex-col relative"
                style={{ animation: 'modalIn 0.25s ease-out' }}
            >
                {/* ── Header ── */}
                <div className="px-6 py-5 border-b border-[#2A2A2A] flex items-center justify-between shrink-0">
                    <div>
                        <p className="text-[9px] font-bold text-[#3B82F6] uppercase tracking-[0.3em] mb-1">
                            Strategic Authorization Protocol
                        </p>
                        <h2 className="text-[20px] font-bold text-white tracking-tight uppercase">
                            {isEdit ? 'Modify Personnel Node' : 'Enroll Strategic Asset'}
                        </h2>
                    </div>
                    <button
                        onClick={() => onClose(false)}
                        className="w-9 h-9 bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg flex items-center justify-center text-[#666] hover:text-white hover:border-[#444] transition-all"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* ── Form Body (scrollable) ── */}
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-6 custom-scrollbar">
                    {error && (
                        <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-3 flex items-center gap-3">
                            <ShieldAlert size={16} className="text-red-500 shrink-0" />
                            <p className="text-red-400 text-[12px] font-semibold">{error}</p>
                        </div>
                    )}
                    {successMsg && (
                        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-3 flex items-center gap-3">
                            <Save size={16} className="text-emerald-400 shrink-0" />
                            <p className="text-emerald-400 text-[12px] font-semibold">{successMsg}</p>
                        </div>
                    )}

                    {/* Section: Identity Matrix */}
                    <section>
                        <div className="flex items-center gap-2 mb-4">
                            <Contact size={15} className="text-[#555]" />
                            <h3 className="text-[11px] font-bold text-white uppercase tracking-[0.15em]">Identity Matrix</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
                            {renderField('Personnel ID', 'employee_code', 'text', { placeholder: 'EMP001', disabled: isEdit })}
                            {renderField('First Name', 'first_name', 'text', { required: true, placeholder: 'Arjun' })}
                            {renderField('Last Name', 'last_name', 'text', { required: true, placeholder: 'Kumar' })}
                            {renderField('Email', 'email', 'email', { required: true, placeholder: 'name@company.com' })}
                            {renderField('Phone', 'phone', 'tel', { placeholder: '+91 00000 00000' })}
                            {renderField('Enrollment Date', 'hire_date', 'date')}
                        </div>
                    </section>

                    <hr className="border-[#1E1E1E]" />

                    {/* Section: Operational Role */}
                    <section>
                        <div className="flex items-center gap-2 mb-4">
                            <Briefcase size={15} className="text-[#555]" />
                            <h3 className="text-[11px] font-bold text-white uppercase tracking-[0.15em]">Operational Role</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
                            {renderField('Department', 'department', 'text', { placeholder: 'Logistics' })}
                            {renderField('Position', 'position', 'text', { placeholder: 'Manager' })}
                            {renderField('Job Title', 'job_title', 'text', { placeholder: 'Sr. Operator' })}
                            {renderField('Status', 'status', 'text', {
                                select: true,
                                options: [
                                    { value: 'Active', label: 'Active' },
                                    { value: 'Inactive', label: 'Inactive' },
                                    { value: 'On Leave', label: 'On Leave' },
                                    { value: 'Terminated', label: 'Terminated' }
                                ]
                            })}
                            {renderField('Employment Type', 'employment_type', 'text', {
                                select: true,
                                options: [
                                    { value: 'full_time', label: 'Full Time' },
                                    { value: 'part_time', label: 'Part Time' },
                                    { value: 'contract', label: 'Contract' },
                                    { value: 'intern', label: 'Intern' }
                                ]
                            })}
                            {renderField('Work Location', 'work_location', 'text', {
                                select: true,
                                options: [
                                    { value: 'warehouse', label: 'Warehouse' },
                                    { value: 'office', label: 'Office' },
                                    { value: 'field', label: 'Field' }
                                ]
                            })}
                        </div>
                    </section>

                    <hr className="border-[#1E1E1E]" />

                    {/* Section: Compensation & Schedule */}
                    <section>
                        <div className="flex items-center gap-2 mb-4">
                            <CreditCard size={15} className="text-[#555]" />
                            <h3 className="text-[11px] font-bold text-white uppercase tracking-[0.15em]">Resources & Schedule</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
                            {renderField('Shift Preference', 'shift_preference', 'text', {
                                select: true,
                                options: [
                                    { value: 'morning', label: 'Morning' },
                                    { value: 'evening', label: 'Evening' },
                                    { value: 'night', label: 'Night' },
                                    { value: 'flexible', label: 'Flexible' }
                                ]
                            })}
                            {renderField('Max Weekly Hours', 'max_weekly_hours', 'number', { placeholder: '40' })}
                            {renderField('Salary (₹)', 'salary', 'number', { placeholder: '50000' })}
                        </div>
                    </section>

                    <hr className="border-[#1E1E1E]" />

                    {/* Section: Emergency Contact */}
                    <section>
                        <div className="flex items-center gap-2 mb-4">
                            <Phone size={15} className="text-[#555]" />
                            <h3 className="text-[11px] font-bold text-white uppercase tracking-[0.15em]">Emergency Contact</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
                            {renderField('Contact Name', 'emergency_contact_name', 'text', { placeholder: 'Contact name' })}
                            {renderField('Contact Phone', 'emergency_contact_phone', 'tel', { placeholder: '+91 00000 00000' })}
                        </div>
                    </section>

                    {/* AI Insights (edit mode only) */}
                    {isEdit && employee.performance_score && (
                        <div className="bg-[#3B82F6]/5 border border-[#3B82F6]/10 rounded-xl p-4 mt-2">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-[10px] font-bold text-[#3B82F6] uppercase tracking-[0.15em]">Performance Insights</h3>
                                <Clock size={14} className="text-[#3B82F6]/50" />
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[
                                    { label: 'Performance', value: `${(parseFloat(employee.performance_score) * 100).toFixed(0)}%`, color: '#10B981' },
                                    { label: 'Burnout Risk', value: `${(parseFloat(employee.burnout_risk || 0) * 100).toFixed(0)}%`, color: parseFloat(employee.burnout_risk) > 0.5 ? '#EF4444' : '#10B981' },
                                    { label: 'Skill Level', value: `LVL ${employee.skill_level || 1}`, color: '#3B82F6' },
                                    { label: 'Promotion', value: `${(parseFloat(employee.promotion_readiness || 0) * 100).toFixed(0)}%`, color: '#3B82F6' }
                                ].map((m, i) => (
                                    <div key={i}>
                                        <div className="text-[8px] font-bold text-[#666] uppercase tracking-wider">{m.label}</div>
                                        <div className="text-[18px] font-bold mt-0.5" style={{ color: m.color }}>{m.value}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </form>

                {/* ── Footer Actions ── */}
                <div className="px-6 py-4 border-t border-[#2A2A2A] flex justify-between items-center shrink-0 bg-[#0E0E0E]">
                    <button
                        type="button"
                        onClick={() => onClose(false)}
                        className="h-10 px-6 bg-transparent text-[#666] border border-[#2A2A2A] rounded-lg text-[11px] font-bold uppercase tracking-wider hover:text-white hover:border-[#444] transition-all"
                    >
                        Abort Modification
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="h-10 px-6 bg-[#3B82F6] text-black rounded-lg text-[11px] font-bold uppercase tracking-wider hover:bg-[#E5C158] hover:shadow-[0_4px_20px_rgba(59,130,246,0.3)] transition-all active:scale-[0.97] flex items-center gap-2 disabled:opacity-50"
                    >
                        {loading ? <Clock size={16} className="animate-spin" /> : <Save size={16} />}
                        {loading ? 'Processing...' : (isEdit ? 'Authorize Update' : 'Initialize Enrollment')}
                    </button>
                </div>
            </div>

            {/* Inline keyframe for entrance animation */}
            <style>{`
                @keyframes modalIn {
                    from { opacity: 0; transform: scale(0.96) translateY(10px); }
                    to { opacity: 1; transform: scale(1) translateY(0); }
                }
            `}</style>
        </div>
    );
}
