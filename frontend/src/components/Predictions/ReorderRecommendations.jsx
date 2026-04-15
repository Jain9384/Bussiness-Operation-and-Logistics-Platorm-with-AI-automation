import React from 'react';
import './ReorderRecommendations.css';

const ReorderRecommendations = ({ recommendations }) => {
    if (!recommendations || recommendations.length === 0) {
        return (
            <div className="empty-state">
                <p>📦 No reorder recommendations</p>
                <p className="empty-subtitle">All products are adequately stocked</p>
            </div>
        );
    }

    const totalCost = recommendations.reduce((sum, r) => sum + r.estimated_cost, 0);

    return (
        <div className="reorder-container">
            <div className="reorder-summary">
                <div className="summary-card">
                    <span className="summary-label">Total Recommendations</span>
                    <span className="summary-value">{recommendations.length}</span>
                </div>
                <div className="summary-card">
                    <span className="summary-label">Estimated Cost</span>
                    <span className="summary-value">${totalCost.toFixed(2)}</span>
                </div>
                <div className="summary-card">
                    <span className="summary-label">Critical Items</span>
                    <span className="summary-value critical">
                        {recommendations.filter(r => r.urgency === 'critical').length}
                    </span>
                </div>
            </div>

            <div className="reorder-table">
                <table>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Current Stock</th>
                            <th>Reorder Point</th>
                            <th>Recommended Qty</th>
                            <th>Days Until Stockout</th>
                            <th>Urgency</th>
                            <th>Confidence</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recommendations.map((rec, index) => (
                            <tr key={index} className={`urgency-${rec.urgency}`}>
                                <td>
                                    <div className="product-cell">
                                        <strong>{rec.product_name}</strong>
                                        <span className="sku-text">SKU: {rec.sku}</span>
                                    </div>
                                </td>
                                <td className="stock-cell">{rec.current_stock}</td>
                                <td>{rec.reorder_point.toFixed(0)}</td>
                                <td className="qty-cell">{rec.recommended_quantity.toFixed(0)}</td>
                                <td className="days-cell">
                                    <span className={`days-badge ${rec.days_until_stockout < 3 ? 'critical' : rec.days_until_stockout < 7 ? 'warning' : 'normal'}`}>
                                        {rec.days_until_stockout.toFixed(1)} days
                                    </span>
                                </td>
                                <td>
                                    <span className={`urgency-badge ${rec.urgency}`}>
                                        {rec.urgency}
                                    </span>
                                </td>
                                <td>
                                    <div className="confidence-cell">
                                        <div className="confidence-bar-small">
                                            <div
                                                className="confidence-fill-small"
                                                style={{ width: `${rec.confidence}%` }}
                                            ></div>
                                        </div>
                                        <span>{rec.confidence.toFixed(0)}%</span>
                                    </div>
                                </td>
                                <td>
                                    <button className="reorder-btn">
                                        📋 Create PO
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="advisory-notice">
                <span className="notice-icon">ℹ️</span>
                <span>These are AI-generated recommendations for decision support. Please review before creating purchase orders.</span>
            </div>
        </div>
    );
};

export default ReorderRecommendations;
