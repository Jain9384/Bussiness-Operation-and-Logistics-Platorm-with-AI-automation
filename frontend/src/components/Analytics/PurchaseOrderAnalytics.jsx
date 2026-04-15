import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';

const COLORS = ['#3B82F6', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#3B82F6'];

const PurchaseOrderAnalytics = ({ data }) => {
    if (!data) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-500">
                No purchase order data available
            </div>
        );
    }

    const { summary = {}, monthlyTrends = [], statusDistribution = [], supplierActivity = [] } = data;
    const { total = 0, pending = 0, completed = 0 } = summary;

    return (
        <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-3">
                <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-xl p-4">
                    <div className="text-[11px] text-[#A0A0A0] uppercase tracking-wider mb-1">Total POs</div>
                    <div className="text-[24px] font-semibold text-white">{total.toLocaleString()}</div>
                </div>
                <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-xl p-4">
                    <div className="text-[11px] text-[#A0A0A0] uppercase tracking-wider mb-1">Pending</div>
                    <div className="text-[24px] font-semibold text-[#3B82F6]">{pending.toLocaleString()}</div>
                </div>
                <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-xl p-4">
                    <div className="text-[11px] text-[#A0A0A0] uppercase tracking-wider mb-1">Completed</div>
                    <div className="text-[24px] font-semibold text-[#10B981]">{completed.toLocaleString()}</div>
                </div>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Monthly Trends */}
                {monthlyTrends.length > 0 && (
                    <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-xl p-6">
                        <h4 className="text-[14px] font-semibold text-white mb-4 uppercase tracking-wider">Monthly PO Trends</h4>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyTrends}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                    <XAxis 
                                        dataKey="month" 
                                        stroke="#666" 
                                        tick={{ fill: '#666', fontSize: 11 }}
                                        tickFormatter={(value) => {
                                            const date = new Date(value);
                                            return date.toLocaleDateString('en-US', { month: 'short' });
                                        }}
                                    />
                                    <YAxis stroke="#666" tick={{ fill: '#666', fontSize: 11 }} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#1A1A1A',
                                            border: '1px solid #333',
                                            borderRadius: '8px',
                                            color: '#fff'
                                        }}
                                    />
                                    <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Status Distribution */}
                {statusDistribution.length > 0 && (
                    <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-xl p-6">
                        <h4 className="text-[14px] font-semibold text-white mb-4 uppercase tracking-wider">PO Status Distribution</h4>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={statusDistribution}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={60}
                                        dataKey="count"
                                        nameKey="status"
                                        label={({ status, count }) => `${status}: ${count}`}
                                    >
                                        {statusDistribution.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#1A1A1A',
                                            border: '1px solid #333',
                                            borderRadius: '8px',
                                            color: '#fff'
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </div>

            {/* Supplier Activity */}
            {supplierActivity.length > 0 && (
                <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-xl p-6">
                    <h4 className="text-[14px] font-semibold text-white mb-4 uppercase tracking-wider">Top Suppliers by Activity</h4>
                    <div className="space-y-3">
                        {supplierActivity.slice(0, 5).map((supplier, index) => (
                            <div key={index} className="flex items-center justify-between bg-[#0B0B0B] rounded-lg p-3">
                                <div className="flex items-center gap-3">
                                    <div 
                                        className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold"
                                        style={{ backgroundColor: `${COLORS[index % COLORS.length]}20`, color: COLORS[index % COLORS.length] }}
                                    >
                                        {index + 1}
                                    </div>
                                    <div>
                                        <div className="text-[13px] font-medium text-white">{supplier.supplierName}</div>
                                        <div className="text-[11px] text-[#666]">{supplier.poCount} purchase orders</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-[13px] font-medium text-[#3B82F6]">₹{supplier.totalAmount.toLocaleString()}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PurchaseOrderAnalytics;
