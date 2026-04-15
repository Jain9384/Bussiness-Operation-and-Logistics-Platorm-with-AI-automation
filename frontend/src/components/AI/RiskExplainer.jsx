import React, { useEffect, useState } from 'react';
import { X, Search, BarChart3, Zap, Cpu } from 'lucide-react';
import { aiInsightsAPI } from '../../services/enhancedDashboardService';
import './RiskExplainer.css';

const RiskExplainer = ({ risk, onClose }) => {
    const [explanation, setExplanation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [executing, setExecuting] = useState(false);
    const [executed, setExecuted] = useState(false);

    useEffect(() => {
        const fetchExplanation = async () => {
            try {
                // Pass relevant context data
                const contextData = {
                    ...risk,
                    // Add any other derived context if needed
                };
                const result = await aiInsightsAPI.explainRisk(risk.type || 'generic', contextData);
                setExplanation(result.data);
            } catch (error) {
                console.error('Failed to explain risk:', error);
            } finally {
                setLoading(false);
            }
        };

        if (risk) {
            fetchExplanation();
            setExecuted(false);
        }
    }, [risk]);

    const handleExecuteAction = async () => {
        setExecuting(true);
        try {
            // Check if action already provides an endpoint or use generic
            const executeId = risk.id || risk.alert_id || risk.risk_id;
            await aiInsightsAPI.executeRiskAction(executeId, explanation.recommendation);
            setExecuted(true);
            setTimeout(() => {
                onClose();
            }, 2000); // Close after showing success for 2 seconds
        } catch (error) {
            console.error('Failed to execute action:', error);
            // Could add an error state/toast here in a production app
            setExecuting(false);
        }
    };

    if (!risk) return null;

    return (
        <div className="risk-explainer-overlay">
            <div className="risk-explainer-modal">
                <div className="modal-header">
                    <div className="header-title">
                        <div className="ai-icon">
                            <Cpu size={24} className="text-purple-400" />
                        </div>
                        <h3>AI Risk Analysis</h3>
                    </div>
                    <button onClick={onClose} className="close-btn">
                        <X size={20} />
                    </button>
                </div>

                <div className="modal-content">
                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner"></div>
                            <p>Analyzing risk patterns...</p>
                        </div>
                    ) : explanation ? (
                        <div className="analysis-result">
                            <div className="risk-header">
                                <span className={`severity-tag ${risk.severity}`}>
                                    {risk.severity.toUpperCase()}
                                </span>
                                <h4>{risk.title}</h4>
                            </div>

                            <div className="section reason-section">
                                <h5><Search size={14} className="mr-2" /> Root Cause Analysis</h5>
                                <p>{explanation.reason}</p>
                            </div>

                            <div className="section data-section">
                                <h5><BarChart3 size={14} className="mr-2" /> Key Data Points</h5>
                                <ul>
                                    {explanation.dataPoints.map((point, idx) => (
                                        <li key={idx}>{point}</li>
                                    ))}
                                </ul>
                            </div>

                            <div className="section action-section">
                                <h5><Zap size={14} className="mr-2" /> Recommended Action</h5>
                                <div className="recommendation-box">
                                        <p>{explanation.recommendation}</p>
                                        <button 
                                            className={`action-btn-primary ${executed ? 'executed' : ''}`}
                                            onClick={handleExecuteAction}
                                            disabled={executing || executed}
                                        >
                                            {executing ? 'Executing...' : executed ? 'Action Executed \u2713' : 'Execute Action'}
                                        </button>
                                    </div>
                            </div>
                        </div>
                    ) : (
                        <div className="error-state">
                            <p>Failed to generate explanation. Please try again.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RiskExplainer;
