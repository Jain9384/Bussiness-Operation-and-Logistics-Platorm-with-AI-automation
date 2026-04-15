import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const RevenueTrendsChart = ({ data }) => {
    if (!data || data.length === 0) {
        return (
            <div className="chart-empty">
                <p>No revenue data available</p>
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2B2C2C" />
                <XAxis
                    dataKey="date"
                    stroke="#FFFFFF"
                    style={{ fontSize: '12px' }}
                />
                <YAxis
                    stroke="#FFFFFF"
                    style={{ fontSize: '12px' }}
                />
                <Tooltip
                    contentStyle={{
                        backgroundColor: '#242424',
                        border: '1px solid #2B2C2C',
                        borderRadius: '6px',
                        color: '#FFFFFF'
                    }}
                />
                <Legend />
                <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6', r: 4 }}
                    activeDot={{ r: 6 }}
                    name="Revenue ($)"
                />
                <Line
                    type="monotone"
                    dataKey="orders"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    dot={{ fill: '#FFFFFF', r: 4 }}
                    activeDot={{ r: 6 }}
                    name="Orders"
                />
            </LineChart>
        </ResponsiveContainer>
    );
};

export default RevenueTrendsChart;
