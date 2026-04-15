import React from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Area,
    ComposedChart,
    Legend
} from 'recharts';

const ForecastChart = ({ data, loading }) => {
    if (loading) {
        return (
            <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg text-gray-400">
                No forecast data available
            </div>
        );
    }

    // Format date for X-Axis
    const formattedData = data.map(item => ({
        ...item,
        displayDate: new Date(item.target_date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
        // Create range for confidence band if confidence score is available
        confidenceHigh: item.predicted_quantity * (1 + (100 - item.confidence_score) / 200),
        confidenceLow: item.predicted_quantity * (1 - (100 - item.confidence_score) / 200),
    }));

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white p-4 border border-gray-200 shadow-lg rounded-md">
                    <p className="font-semibold text-gray-800">{label}</p>
                    <p className="text-indigo-600 font-medium">
                        Predicted: {payload[0].value.toFixed(0)} units
                    </p>
                    {payload[0].payload.confidence_score && (
                        <p className="text-xs text-gray-500 mt-1">
                            Confidence: {payload[0].payload.confidence_score}%
                        </p>
                    )}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900">7-Day Sales Volume Forecast</h3>
                <p className="text-sm text-gray-500">Predicted daily order volume for the next week</p>
            </div>

            <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                        data={formattedData}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis
                            dataKey="displayDate"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#6B7280', fontSize: 12 }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#6B7280', fontSize: 12 }}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />

                        {/* Confidence Band (simulated with range area if we had range data, relying on single line for now but preparing structure) */}
                        {/* 
                         In a real scenario with range data, we'd use Area for the band. 
                         For now, we'll just show the main prediction line.
                        */}

                        <Area
                            type="monotone"
                            dataKey="predicted_quantity"
                            fill="url(#colorGradient)"
                            fillOpacity={0.2}
                            stroke="none"
                            name="Volume"
                        />

                        <Line
                            type="monotone"
                            dataKey="predicted_quantity"
                            stroke="#4F46E5"
                            strokeWidth={3}
                            dot={{ fill: '#4F46E5', strokeWidth: 2, r: 4, stroke: '#fff' }}
                            activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
                            name="Predicted Sales"
                        />

                        <defs>
                            <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-gray-500 border-t pt-4">
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                    <span>AI Ensemble Model</span>
                </div>
                <div className="italic">
                    Updated just now
                </div>
            </div>
        </div>
    );
};

export default ForecastChart;
