import React from 'react';
import { Link } from 'react-router-dom';
import { useRisk } from '../../contexts/RiskContext';
import { Icon, IconNames, Badge } from '../ui';

/**
 * RiskSummaryWidget - Compact risk overview for main dashboard
 * Shows overall risk score and top risks with link to full dashboard
 */
const RiskSummaryWidget = () => {
    const { overallRiskScore, activeRisks, loading } = useRisk();

    // Get top 3 highest severity risks
    const topRisks = activeRisks
        .sort((a, b) => {
            const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
            return (severityOrder[b.severity] || 0) - (severityOrder[a.severity] || 0);
        })
        .slice(0, 3);

    const getRiskScoreColor = (score) => {
        if (score >= 7) return 'text-severity-critical';
        if (score >= 4) return 'text-severity-high';
        if (score >= 2) return 'text-severity-medium';
        return 'text-status-success';
    };

    const getRiskScoreLabel = (score) => {
        if (score >= 7) return 'Critical';
        if (score >= 4) return 'High';
        if (score >= 2) return 'Medium';
        return 'Low';
    };

    const getSeverityColor = (severity) => {
        const colors = {
            critical: 'text-severity-critical',
            high: 'text-severity-high',
            medium: 'text-severity-medium',
            low: 'text-status-success'
        };
        return colors[severity] || 'text-text-tertiary';
    };

    const formatRiskType = (type) => {
        return type.split('_').map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Risk Score Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Icon name={IconNames.WARNING} size="md" className={getRiskScoreColor(overallRiskScore)} />
                    <div>
                        <h3 className="text-h3 font-semibold text-text-primary">Risk Overview</h3>
                        <p className="text-caption text-text-tertiary">AI-powered risk detection</p>
                    </div>
                </div>
                <Link
                    to="/risks"
                    className="text-label text-primary hover:text-primary-hover font-medium flex items-center gap-1"
                >
                    View All
                    <Icon name={IconNames.ARROW_RIGHT} size="sm" />
                </Link>
            </div>

            {/* Overall Risk Score */}
            <div className="flex items-center justify-between p-4 bg-bg-tertiary rounded-md">
                <div>
                    <div className="text-caption text-text-tertiary mb-1">Overall Risk Score</div>
                    <div className={`text-h1 font-bold ${getRiskScoreColor(overallRiskScore)}`}>
                        {Number(overallRiskScore || 0).toFixed(1)}/10
                    </div>
                </div>
                <Badge
                    type="severity"
                    value={getRiskScoreLabel(overallRiskScore).toLowerCase()}
                    label={getRiskScoreLabel(overallRiskScore)}
                    size="lg"
                />
            </div>

            {/* Active Risks Summary */}
            <div className="flex items-center justify-between p-3 bg-bg-secondary rounded-md border border-border-default">
                <div className="text-body text-text-secondary">Active Risks</div>
                <div className="text-h2 font-bold text-text-primary">{activeRisks.length}</div>
            </div>

            {/* Top Risks */}
            {topRisks.length > 0 ? (
                <div className="space-y-2">
                    <div className="text-caption text-text-tertiary font-medium">Top Risks</div>
                    {topRisks.map((risk, idx) => (
                        <div
                            key={risk.risk_id || idx}
                            className="flex items-start gap-3 p-3 bg-bg-tertiary rounded-md hover:bg-bg-elevated transition-colors"
                        >
                            <Icon
                                name={IconNames.ALERT_TRIANGLE}
                                size="sm"
                                className={`mt-0.5 ${getSeverityColor(risk.severity)}`}
                            />
                            <div className="flex-1 min-w-0">
                                <div className="text-body text-text-primary font-medium truncate">
                                    {formatRiskType(risk.risk_type)}
                                </div>
                                <div className="text-caption text-text-tertiary">
                                    Score: {risk.normalized_score || risk.risk_score || 0}/10
                                </div>
                            </div>
                            <Badge
                                type="severity"
                                value={risk.severity}
                                size="sm"
                            />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-6">
                    <Icon name={IconNames.CHECK} size="lg" className="text-status-success mx-auto mb-2" />
                    <div className="text-body text-text-secondary">No active risks detected</div>
                    <div className="text-caption text-text-tertiary">All systems operating normally</div>
                </div>
            )}
        </div>
    );
};

export default RiskSummaryWidget;
