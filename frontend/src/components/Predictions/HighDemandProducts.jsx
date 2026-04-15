import React from 'react';
import './HighDemandProducts.css';

const HighDemandProducts = ({ products }) => {
    if (!products || products.length === 0) {
        return (
            <div className="empty-state">
                <p>🔥 No high-demand products detected</p>
                <p className="empty-subtitle">All products have stable demand patterns</p>
            </div>
        );
    }

    const getUrgencyColor = (urgency) => {
        switch (urgency) {
            case 'critical': return '#dc2626';
            case 'high': return '#ea580c';
            case 'medium': return '#3B82F6';
            default: return '#10b981';
        }
    };

    const getUrgencyIcon = (urgency) => {
        switch (urgency) {
            case 'critical': return '🚨';
            case 'high': return '⚠️';
            case 'medium': return '📊';
            default: return '✅';
        }
    };

    return (
        <div className="high-demand-container">
            <div className="demand-summary">
                <div className="summary-stat">
                    <span className="summary-label">Total Products</span>
                    <span className="summary-value">{products.length}</span>
                </div>
                <div className="summary-stat">
                    <span className="summary-label">Critical</span>
                    <span className="summary-value critical">{products.filter(p => p.urgency === 'critical').length}</span>
                </div>
                <div className="summary-stat">
                    <span className="summary-label">High</span>
                    <span className="summary-value high">{products.filter(p => p.urgency === 'high').length}</span>
                </div>
            </div>

            <div className="products-grid">
                {products.map((product, index) => (
                    <div key={index} className="product-card" data-urgency={product.urgency}>
                        <div className="card-header">
                            <div className="product-info">
                                <h3>{product.product_name}</h3>
                                <span className="sku">SKU: {product.sku}</span>
                            </div>
                            <div className="urgency-badge" style={{ background: getUrgencyColor(product.urgency) }}>
                                {getUrgencyIcon(product.urgency)} {product.urgency.toUpperCase()}
                            </div>
                        </div>

                        <div className="card-metrics">
                            <div className="metric">
                                <span className="metric-label">Current Stock</span>
                                <span className="metric-value">{product.current_stock}</span>
                            </div>
                            <div className="metric">
                                <span className="metric-label">Daily Demand</span>
                                <span className="metric-value trend-up">
                                    ↗ {product.predicted_daily_demand}
                                </span>
                            </div>
                            <div className="metric">
                                <span className="metric-label">Days Until Stockout</span>
                                <span className="metric-value" style={{
                                    color: product.days_until_stockout < 3 ? '#dc2626' :
                                        product.days_until_stockout < 7 ? '#ea580c' : '#10b981'
                                }}>
                                    {product.days_until_stockout.toFixed(1)} days
                                </span>
                            </div>
                        </div>

                        <div className="card-footer">
                            <div className="confidence-indicator">
                                <span className="confidence-label">Confidence:</span>
                                <div className="confidence-bar">
                                    <div
                                        className="confidence-fill"
                                        style={{ width: `${product.confidence}%` }}
                                    ></div>
                                </div>
                                <span className="confidence-value">{product.confidence.toFixed(0)}%</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default HighDemandProducts;
