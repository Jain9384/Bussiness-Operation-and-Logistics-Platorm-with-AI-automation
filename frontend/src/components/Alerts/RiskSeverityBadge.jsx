import React from 'react';
import './RiskSeverityBadge.css';

/**
 * RiskSeverityBadge Component
 * Visual indicator for risk severity with color coding
 * 
 * Props:
 * - severity: 'low' | 'medium' | 'high' | 'critical'
 * - score: number (0-10)
 * - showTooltip: boolean (optional)
 */

const RiskSeverityBadge = ({ severity, score, showTooltip = true }) => {
    const getSeverityConfig = (sev) => {
        const configs = {
            low: {
                color: '#4CAF50',
                icon: '🟢',
                label: 'Low Risk',
                description: 'Minimal impact, routine monitoring'
            },
            medium: {
                color: '#FF9800',
                icon: '🟡',
                label: 'Medium Risk',
                description: 'Moderate impact, requires attention'
            },
            high: {
                color: '#F44336',
                icon: '🔴',
                label: 'High Risk',
                description: 'Significant impact, immediate action needed'
            },
            critical: {
                color: '#9C27B0',
                icon: '🔴',
                label: 'Critical Risk',
                description: 'Severe impact, urgent action required'
            }
        };

        return configs[sev?.toLowerCase()] || configs.medium;
    };

    const config = getSeverityConfig(severity);

    return (
        <div className="risk-severity-badge" title={showTooltip ? config.description : ''}>
            <div
                className="severity-indicator"
                style={{ backgroundColor: config.color }}
            >
                <span className="severity-icon">{config.icon}</span>
                <span className="severity-label">{config.label}</span>
            </div>
            {score !== undefined && score !== null && (
                <div className="risk-score">
                    <span className="score-value">{score.toFixed(1)}</span>
                    <span className="score-max">/10</span>
                </div>
            )}
        </div>
    );
};

export default RiskSeverityBadge;
