import React from 'react';

export default function EmployeeDetailsModal({ employee, onClose }) {
    if (!employee) return null;

    const getStatusBadge = (status) => {
        const badges = {
            active: 'bg-green-100 text-green-800',
            inactive: 'bg-gray-100 text-gray-800',
            on_leave: 'bg-yellow-100 text-yellow-800',
            terminated: 'bg-red-100 text-red-800'
        };
        const labels = {
            active: '✅ Active',
            inactive: '⏸️ Inactive',
            on_leave: '🏖️ On Leave',
            terminated: '❌ Terminated'
        };
        return (
            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${badges[status] || badges.inactive}`}>
                {labels[status] || status}
            </span>
        );
    };

    const getRoleBadge = (role) => {
        const badges = {
            admin: 'bg-purple-100 text-purple-800',
            manager: 'bg-blue-100 text-blue-800',
            warehouse: 'bg-orange-100 text-orange-800',
            delivery: 'bg-teal-100 text-teal-800'
        };
        return (
            <span className={`px-2 py-1 inline-flex text-xs leading-4 font-medium rounded ${badges[role?.toLowerCase()] || 'bg-gray-100 text-gray-800'}`}>
                {role || 'N/A'}
            </span>
        );
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-900">Employee Details</h2>
                    <button
                        onClick={() => onClose(false)}
                        className="text-gray-400 hover:text-gray-600 text-2xl"
                    >
                        ×
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {/* Profile Section */}
                    <div className="flex items-start gap-6 mb-6 pb-6 border-b border-gray-200">
                        <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-2xl">
                            {employee.first_name?.[0]}{employee.last_name?.[0]}
                        </div>
                        <div className="flex-1">
                            <h3 className="text-2xl font-bold text-gray-900 mb-1">
                                {employee.first_name} {employee.last_name}
                            </h3>
                            <p className="text-gray-600 mb-2">{employee.position || 'N/A'}</p>
                            <div className="flex gap-2 items-center">
                                {getStatusBadge(employee.status)}
                                {getRoleBadge(employee.user_role)}
                            </div>
                        </div>
                    </div>

                    {/* Basic Information */}
                    <div className="mb-6">
                        <h4 className="text-lg font-semibold text-gray-900 mb-4">📋 Basic Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Employee ID</label>
                                <p className="text-gray-900">{employee.employee_code}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Department</label>
                                <p className="text-gray-900">{employee.department || 'N/A'}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Position</label>
                                <p className="text-gray-900">{employee.position || 'N/A'}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Hire Date</label>
                                <p className="text-gray-900">{formatDate(employee.hire_date)}</p>
                            </div>
                        </div>
                    </div>

                    {/* Contact Information */}
                    <div className="mb-6">
                        <h4 className="text-lg font-semibold text-gray-900 mb-4">📞 Contact Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                                <p className="text-gray-900">{employee.email}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Phone</label>
                                <p className="text-gray-900">{employee.phone || 'N/A'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Emergency Contact */}
                    {(employee.emergency_contact_name || employee.emergency_contact_phone) && (
                        <div className="mb-6">
                            <h4 className="text-lg font-semibold text-gray-900 mb-4">🚨 Emergency Contact</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Contact Name</label>
                                    <p className="text-gray-900">{employee.emergency_contact_name || 'N/A'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Contact Phone</label>
                                    <p className="text-gray-900">{employee.emergency_contact_phone || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Current Assignments */}
                    <div className="mb-6">
                        <h4 className="text-lg font-semibold text-gray-900 mb-4">📦 Current Assignments</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-blue-600 font-medium">Assigned Orders</p>
                                        <p className="text-2xl font-bold text-blue-900">
                                            {employee.assigned_orders_count || 0}
                                        </p>
                                    </div>
                                    <div className="text-3xl">📦</div>
                                </div>
                            </div>
                            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-purple-600 font-medium">Assigned Events</p>
                                        <p className="text-2xl font-bold text-purple-900">
                                            {employee.assigned_events_count || 0}
                                        </p>
                                    </div>
                                    <div className="text-3xl">🎯</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Metadata */}
                    <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">System Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-600">
                            <div>
                                <span className="font-medium">Created:</span> {formatDate(employee.created_at)}
                            </div>
                            <div>
                                <span className="font-medium">Last Updated:</span> {formatDate(employee.updated_at)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end">
                    <button
                        onClick={() => onClose(false)}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
