import React from 'react';
import './PredictionInsights.css';

const PredictionInsights = ({ insights }) => {
    if (!insights || insights.length === 0) {
        return null;
    }

    const getInsightIcon = (type) => {
        switch (type) {
            case 'warning': return '⚠️';
            case 'success': return '✅';
            case 'action': return '📋';
            default: return 'ℹ️';
        }
    };

    const getInsightClass = (type) => {
        switch (type) {
            case 'warning': return 'warning';
            case 'success': return 'success';
            case 'action': return 'action';
            default: return 'info';
        }
    };

    return (
        <div className="insights-container">
            {insights.map((insight, index) => (
                <div key={index} className={`insight-card ${getInsightClass(insight.type)}`}>
                    <div className="insight-icon">{getInsightIcon(insight.type)}</div>
                    <div className="insight-content">
                        <h4>{insight.title}</h4>
                        <p>{insight.message}</p>
                        {insight.action && (
                            <div className="insight-action">
                                <strong>Action:</strong> {insight.action}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default PredictionInsights;
