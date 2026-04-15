import React from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar
} from 'recharts';

const COLORS = ['#3B82F6', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#3B82F6'];

const PaymentAnalyticsChart = ({ data }) => {
    if (!data) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-500">
                No payment data available
            </div>
        );
    }

    const { 
        dailyRevenue = [], 
        paymentMethods = [], 
        monthlyRevenue = [], 
        statusDistribution = [],
        totalRevenue = 0,
        totalTransactions = 0 
    } = data;

    return (
        <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-xl p-4">
                    <div className="text-[12px] text-[#A0A0A0] uppercase tracking-widest mb-1">Total Revenue</div>
                    <div className="text-[28px] font-semibold text-[#3B82F6]">₹{totalRevenue.toLocaleString()}</div>
                </div>
                <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-xl p-4">
                    <div className="text-[12px] text-[#A0A0A0] uppercase tracking-widest mb-1">Transactions</div>
                    <div className="text-[28px] font-semibold text-white">{totalTransactions.toLocaleString()}</div>
                </div>
            </div>

            {/* Daily Revenue Trend */}
            {dailyRevenue.length > 0 && (
                <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-xl p-6">
                    <h4 className="text-[14px] font-semibold text-white mb-4 uppercase tracking-wider">Daily Revenue Trend</h4>
                    <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={dailyRevenue}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                <XAxis 
                                    dataKey="date" 
                                    stroke="#666" 
                                    tick={{ fill: '#666', fontSize: 11 }}
                                    tickFormatter={(value) => {
                                        const date = new Date(value);
                                        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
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
                                    formatter={(value) => [`₹${parseFloat(value).toLocaleString()}`, 'Revenue']}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="revenue" 
                                    stroke="#3B82F6" 
                                    fillOpacity={1} 
                                    fill="url(#colorRevenue)" 
                                    strokeWidth={2}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Payment Methods */}
                {paymentMethods.length > 0 && (
                    <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-xl p-6">
                        <h4 className="text-[14px] font-semibold text-white mb-4 uppercase tracking-wider">Payment Methods</h4>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={paymentMethods}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={60}
                                        dataKey="amount"
                                        nameKey="method"
                                        label={({ method, percent }) => `${method}: ${(percent * 100).toFixed(0)}%`}
                                    >
                                        {paymentMethods.map((entry, index) => (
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
                                        formatter={(value, name, props) => [`₹${parseFloat(value).toLocaleString()}`, props.payload.method]}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Monthly Revenue */}
                {monthlyRevenue.length > 0 && (
                    <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-xl p-6">
                        <h4 className="text-[14px] font-semibold text-white mb-4 uppercase tracking-wider">Monthly Revenue</h4>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyRevenue}>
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
                                        formatter={(value) => [`₹${parseFloat(value).toLocaleString()}`, 'Revenue']}
                                    />
                                    <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </div>

            {/* Payment Status */}
            {statusDistribution.length > 0 && (
                <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-xl p-6">
                    <h4 className="text-[14px] font-semibold text-white mb-4 uppercase tracking-wider">Payment Status</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {statusDistribution.map((status, index) => (
                            <div key={index} className="bg-[#0B0B0B] rounded-lg p-4">
                                <div className="text-[11px] text-[#A0A0A0] uppercase tracking-wider mb-1">{status.status}</div>
                                <div className="text-[20px] font-semibold" style={{ color: COLORS[index % COLORS.length] }}>
                                    {status.count}
                                </div>
                                <div className="text-[12px] text-[#666]">₹{parseFloat(status.amount || 0).toLocaleString()}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PaymentAnalyticsChart;
