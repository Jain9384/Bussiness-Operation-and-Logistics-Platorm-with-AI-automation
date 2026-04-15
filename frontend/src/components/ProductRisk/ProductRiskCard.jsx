import React from 'react';
import { useNavigate } from 'react-router-dom';
import productRiskService from '../../services/productRiskService';
import './ProductRiskCard.css';

/**
 * ProductRiskCard Component
 * Displays a compact overview of a product's risk assessment
 */

const ProductRiskCard = ({ assessment, onRefresh }) => {
    const navigate = useNavigate();

    if (!assessment || !assessment.product) {
        return null;
    }

    const { product } = assessment;
    const riskColor = productRiskService.getRiskColor(assessment.risk_level);
    const riskEmoji = productRiskService.getRiskEmoji(assessment.risk_level);

    const handleViewDetails = () => {
        navigate(`/products/risk-analysis/${product.inventory_id}`);
    };

    const getRiskDimensionColor = (score) => {
        if (score >= 8.0) return '#EF4444'; // Red
        if (score >= 6.0) return '#3B82F6'; // Orange
        if (score >= 4.0) return '#3B82F6'; // Yellow
        return '#22C55E'; // Green
    };

    const getDaysUntilStockout = () => {
        const stockoutDate = assessment.ai_prediction?.predicted_stockout_date;
        if (!stockoutDate) return null;

        const days = Math.ceil((new Date(stockoutDate) - new Date()) / (1000 * 60 * 60 * 24));
        return days > 0 ? days : 0;
    };

    const daysUntilStockout = getDaysUntilStockout();

    // AI ENHANCEMENTS: Check for external factors and anomalies
    const externalFactors = assessment.ai_prediction?.impact_factors || {};
    const weatherFactor = externalFactors.factors?.weather;
    const marketFactor = externalFactors.factors?.market;

    // Check for anomalies in recommendations
    const hasAnomaly = assessment.recommendations?.some(r => r.category === 'anomaly');

    return (
        <div className="product-risk-card" style={{ borderLeftColor: riskColor }}>
            {/* Header */}
            <div className="risk-card-header">
                <div className="product-info">
                    <h3 className="product-name">{product.product_name}</h3>
                    <span className="product-sku">SKU: {product.sku}</span>
                </div>
                <div className="risk-level-badge" style={{ backgroundColor: riskColor }}>
                    {riskEmoji} {assessment.risk_level.toUpperCase()}
                </div>
            </div>

            {/* AI ALERTS SECTION */}
            {(hasAnomaly || (weatherFactor && weatherFactor.severity === 'High')) && (
                <div className="ai-alerts-container">
                    {hasAnomaly && (
                        <div className="ai-alert anomaly">
                            <span className="alert-icon">⚠️</span>
                            <span className="alert-text">Anomaly Detected</span>
                        </div>
                    )}
                    {weatherFactor && weatherFactor.severity === 'High' && (
                        <div className="ai-alert weather">
                            <span className="alert-icon">🌩️</span>
                            <span className="alert-text">Severe Weather: {weatherFactor.condition}</span>
                        </div>
                    )}
                </div>
            )}

            {/* Overall Risk Score */}
            <div className="overall-risk-score">
                <div className="score-circle" style={{ borderColor: riskColor }}>
                    <span className="score-value">{productRiskService.formatRiskScore(assessment.overall_risk_score)}</span>
                    <span className="score-label">Risk Score</span>
                </div>
            </div>

            {/* Risk Dimensions */}
            <div className="risk-dimensions">
                <div className="dimension-row">
                    <div className="dimension-item">
                        <div className="dimension-header">
                            <span className="dimension-icon">📦</span>
                            <span className="dimension-name">Stock</span>
                        </div>
                        <div className="dimension-meter">
                            <div
                                className="meter-fill"
                                style={{
                                    width: `${(assessment.stock_risk_score / 10) * 100}%`,
                                    backgroundColor: getRiskDimensionColor(assessment.stock_risk_score)
                                }}
                            />
                        </div>
                        <span className="dimension-score">{productRiskService.formatRiskScore(assessment.stock_risk_score)}</span>
                    </div>

                    <div className="dimension-item">
                        <div className="dimension-header">
                            <span className="dimension-icon">📋</span>
                            <span className="dimension-name">Order</span>
                        </div>
                        <div className="dimension-meter">
                            <div
                                className="meter-fill"
                                style={{
                                    width: `${(assessment.order_risk_score / 10) * 100}%`,
                                    backgroundColor: getRiskDimensionColor(assessment.order_risk_score)
                                }}
                            />
                        </div>
                        <span className="dimension-score">{productRiskService.formatRiskScore(assessment.order_risk_score)}</span>
                    </div>
                </div>

                <div className="dimension-row">
                    <div className="dimension-item">
                        <div className="dimension-header">
                            <span className="dimension-icon">🚚</span>
                            <span className="dimension-name">Delivery</span>
                        </div>
                        <div className="dimension-meter">
                            <div
                                className="meter-fill"
                                style={{
                                    width: `${(assessment.delivery_risk_score / 10) * 100}%`,
                                    backgroundColor: getRiskDimensionColor(assessment.delivery_risk_score)
                                }}
                            />
                        </div>
                        <span className="dimension-score">{productRiskService.formatRiskScore(assessment.delivery_risk_score)}</span>
                    </div>

                    <div className="dimension-item">
                        <div className="dimension-header">
                            <span className="dimension-icon">💰</span>
                            <span className="dimension-name">Revenue</span>
                        </div>
                        <div className="dimension-meter">
                            <div
                                className="meter-fill"
                                style={{
                                    width: `${(assessment.revenue_risk_score / 10) * 100}%`,
                                    backgroundColor: getRiskDimensionColor(assessment.revenue_risk_score)
                                }}
                            />
                        </div>
                        <span className="dimension-score">{productRiskService.formatRiskScore(assessment.revenue_risk_score)}</span>
                    </div>
                </div>
            </div>

            {/* Quick Stats & Market Context */}
            <div className="quick-stats">
                <div className="stat-item">
                    <span className="stat-label">Stock</span>
                    <span className="stat-value">{product.current_stock}</span>
                </div>

                {/* Market Trend Indicator */}
                {marketFactor && (
                    <div className="stat-item">
                        <span className="stat-label">Market</span>
                        <span className={`stat-value market-${marketFactor.trend.toLowerCase()}`}>
                            {marketFactor.trend === 'Booming' ? '🔥' : marketFactor.trend === 'Sluggish' ? '🐌' : '📊'} {marketFactor.trend}
                        </span>
                    </div>
                )}

                {daysUntilStockout !== null && (
                    <div className="stat-item warning">
                        <span className="stat-label">Stockout</span>
                        <span className="stat-value">{daysUntilStockout} days</span>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="card-actions">

                {onRefresh && (
                    <button className="btn-refresh" onClick={() => onRefresh(product.inventory_id)}>
                        Refresh
                    </button>
                )}
            </div>

            {/* Assessment Timestamp */}
            <div className="assessment-time">
                Assessed {new Date(assessment.assessed_at).toLocaleString()}
                {externalFactors.factors && <span className="ai-tag"> • AI Enhanced</span>}
            </div>
        </div>
    );
};

export default ProductRiskCard;
