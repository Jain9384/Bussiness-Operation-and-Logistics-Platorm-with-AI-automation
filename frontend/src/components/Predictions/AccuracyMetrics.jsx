import React from 'react';
import './AccuracyMetrics.css';

const AccuracyMetrics = ({ metrics }) => {
    if (!metrics || metrics.total_predictions === 0) {
        return (
            <div className="empty-state">
                <p>🎯 No accuracy data available yet</p>
                <p className="empty-subtitle">Predictions need time to accumulate actual data</p>
            </div>
        );
    }

    const getAccuracyColor = (accuracy) => {
        if (accuracy >= 80) return '#10b981';
        if (accuracy >= 60) return '#3B82F6';
        return '#ef4444';
    };

    return (
        <div className="accuracy-container">
            <div className="accuracy-overview">
                <div className="accuracy-card main">
                    <span className="accuracy-label">Overall Accuracy</span>
                    <span
                        className="accuracy-value"
                        style={{ color: getAccuracyColor(metrics.overall_accuracy) }}
                    >
                        {metrics.overall_accuracy.toFixed(1)}%
                    </span>
                    <span className="accuracy-subtitle">
                        Based on {metrics.total_predictions} predictions
                    </span>
                </div>

                {metrics.by_method && Object.keys(metrics.by_method).length > 0 && (
                    <div className="method-accuracy">
                        <h3>Accuracy by Method</h3>
                        {Object.entries(metrics.by_method).map(([method, accuracy]) => (
                            <div key={method} className="method-row">
                                <span className="method-name">
                                    {method.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                </span>
                                <div className="method-bar">
                                    <div
                                        className="method-fill"
                                        style={{
                                            width: `${accuracy}%`,
                                            background: getAccuracyColor(accuracy)
                                        }}
                                    ></div>
                                </div>
                                <span className="method-value">{accuracy.toFixed(1)}%</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {metrics.recent_predictions && metrics.recent_predictions.length > 0 && (
                <div className="recent-predictions">
                    <h3>Recent Predictions</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Predicted</th>
                                <th>Actual</th>
                                <th>Accuracy</th>
                                <th>Method</th>
                            </tr>
                        </thead>
                        <tbody>
                            {metrics.recent_predictions.map((pred, index) => (
                                <tr key={index}>
                                    <td>{new Date(pred.date).toLocaleDateString()}</td>
                                    <td>{pred.predicted.toFixed(1)}</td>
                                    <td>{pred.actual.toFixed(1)}</td>
                                    <td>
                                        <span
                                            className="accuracy-badge"
                                            style={{ background: getAccuracyColor(pred.accuracy) }}
                                        >
                                            {pred.accuracy.toFixed(1)}%
                                        </span>
                                    </td>
                                    <td className="method-cell">{pred.method}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AccuracyMetrics;
