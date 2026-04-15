import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, ComposedChart } from 'recharts';
import './SalesForecastChart.css';

const SalesForecastChart = ({ data }) => {
    if (!data || data.length === 0) {
        return (
            <div className="chart-empty">
                <p>📊 No forecast data available</p>
                <p className="empty-subtitle">Generate predictions to see the forecast</p>
            </div>
        );
    }

    // Calculate confidence bands (±10% of prediction)
    const chartData = data.map(d => ({
        date: new Date(d.target_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        predicted: parseFloat(d.predicted_quantity),
        confidence: parseFloat(d.confidence_score),
        upperBound: parseFloat(d.predicted_quantity) * 1.1,
        lowerBound: parseFloat(d.predicted_quantity) * 0.9
    }));

    const avgConfidence = data.reduce((sum, d) => sum + parseFloat(d.confidence_score), 0) / data.length;
    const totalPredicted = data.reduce((sum, d) => sum + parseFloat(d.predicted_quantity), 0);

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <div className="custom-tooltip">
                    <p className="tooltip-date">{payload[0].payload.date}</p>
                    <p className="tooltip-value">
                        <strong>Predicted:</strong> {payload[0].value.toFixed(1)} units
                    </p>
                    <p className="tooltip-confidence">
                        <strong>Confidence:</strong> {payload[0].payload.confidence.toFixed(1)}%
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="forecast-chart-container">
            <div className="chart-stats">
                <div className="stat-card">
                    <span className="stat-label">Total Predicted</span>
                    <span className="stat-value">{totalPredicted.toFixed(0)} units</span>
                </div>
                <div className="stat-card">
                    <span className="stat-label">Avg Confidence</span>
                    <span className="stat-value confidence-badge" data-level={avgConfidence >= 70 ? 'high' : avgConfidence >= 50 ? 'medium' : 'low'}>
                        {avgConfidence.toFixed(1)}%
                    </span>
                </div>
                <div className="stat-card">
                    <span className="stat-label">Forecast Method</span>
                    <span className="stat-value">Ensemble ML</span>
                </div>
            </div>

            <ResponsiveContainer width="100%" height={400}>
                <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="confidenceBand" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1} />
                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.05} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        stroke="#6b7280"
                    />
                    <YAxis
                        tick={{ fontSize: 12 }}
                        stroke="#6b7280"
                        label={{ value: 'Units', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                        wrapperStyle={{ fontSize: 12 }}
                        iconType="line"
                    />

                    {/* Confidence band */}
                    <Area
                        type="monotone"
                        dataKey="upperBound"
                        stroke="none"
                        fill="url(#confidenceBand)"
                        name="Confidence Band"
                    />
                    <Area
                        type="monotone"
                        dataKey="lowerBound"
                        stroke="none"
                        fill="url(#confidenceBand)"
                    />

                    {/* Main prediction line */}
                    <Line
                        type="monotone"
                        dataKey="predicted"
                        stroke="#4f46e5"
                        strokeWidth={3}
                        dot={{ fill: '#4f46e5', r: 5 }}
                        activeDot={{ r: 7 }}
                        name="Predicted Sales"
                    />
                </ComposedChart>
            </ResponsiveContainer>

            <div className="chart-legend">
                <div className="legend-item">
                    <span className="legend-dot" style={{ background: '#4f46e5' }}></span>
                    <span>ML Prediction (Ensemble)</span>
                </div>
                <div className="legend-item">
                    <span className="legend-band"></span>
                    <span>Confidence Band (±10%)</span>
                </div>
            </div>
        </div>
    );
};

export default SalesForecastChart;
