import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const TopProductsChart = ({ data }) => {
    if (!data || data.length === 0) {
        return (
            <div className="chart-empty">
                <p>No product data available</p>
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={2} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2B2C2C" />
                <XAxis dataKey="name" stroke="#FFFFFF" axisLine={false} tickLine={false} />
                <YAxis stroke="#FFFFFF" axisLine={false} tickLine={false} />
                <Tooltip
                    contentStyle={{ borderRadius: '8px', border: '1px solid #2B2C2C', backgroundColor: '#242424', color: '#FFFFFF', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.3)' }}
                    cursor={{ fill: '#2B2C2C' }}
                />
                <Legend iconType="circle" />

                {/* Dark Blue Bar */}
                <Bar
                    dataKey="revenue"
                    name="Sales"
                    fill="#3B82F6"
                    radius={[4, 4, 0, 0]}
                    barSize={12}
                />

                {/* Light Blue Bar */}
                <Bar
                    dataKey="orders" // Using orders count as secondary metric if available, or just mocking for visual check
                    name="Visits"
                    fill="#FFFFFF"
                    radius={[4, 4, 0, 0]}
                    barSize={12}
                />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default TopProductsChart;
