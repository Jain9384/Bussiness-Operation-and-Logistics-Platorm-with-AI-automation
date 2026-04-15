const { Model, DataTypes } = require('sequelize');

/**
 * ProductRiskAssessment Model
 * Stores comprehensive multi-dimensional risk analysis for each product
 * with AI predictions and actionable recommendations
 */

class ProductRiskAssessment extends Model {
    static init(sequelize, Sequelize) {
        return super.init({
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            product_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'inventory',
                    key: 'inventory_id'
                },
                onDelete: 'CASCADE',
                comment: 'Foreign key to inventory table'
            },

            // Individual Risk Dimension Scores (0-10 scale)
            stock_risk_score: {
                type: DataTypes.DECIMAL(4, 2),
                allowNull: false,
                validate: {
                    min: 0.0,
                    max: 10.0
                },
                comment: 'Stock risk score: inventory levels, stockout probability'
            },
            order_risk_score: {
                type: DataTypes.DECIMAL(4, 2),
                allowNull: false,
                validate: {
                    min: 0.0,
                    max: 10.0
                },
                comment: 'Order risk score: demand volatility, fulfillment capacity'
            },
            delivery_risk_score: {
                type: DataTypes.DECIMAL(4, 2),
                allowNull: false,
                validate: {
                    min: 0.0,
                    max: 10.0
                },
                comment: 'Delivery risk score: shipping delays, carrier performance'
            },
            revenue_risk_score: {
                type: DataTypes.DECIMAL(4, 2),
                allowNull: false,
                validate: {
                    min: 0.0,
                    max: 10.0
                },
                comment: 'Revenue risk score: sales trends, profit margins'
            },

            // Weighted Overall Risk Score
            overall_risk_score: {
                type: DataTypes.DECIMAL(4, 2),
                allowNull: false,
                validate: {
                    min: 0.0,
                    max: 10.0
                },
                comment: 'Weighted average: Stock(35%) + Order(30%) + Delivery(20%) + Revenue(15%)'
            },

            // Risk Level Classification
            risk_level: {
                type: DataTypes.STRING(20),
                allowNull: false,
                comment: 'Critical(≥8.0), High(≥6.0), Medium(≥4.0), Low(<4.0)'
            },

            // Detailed Risk Factors (JSONB for flexibility)
            stock_risk_factors: {
                type: DataTypes.JSONB,
                allowNull: true,
                comment: 'Detailed stock risk breakdown: current_stock, min_stock, days_until_stockout, reorder_point, stockout_probability'
            },
            order_risk_factors: {
                type: DataTypes.JSONB,
                allowNull: true,
                comment: 'Detailed order risk breakdown: avg_daily_demand, demand_volatility, pending_orders, fulfillment_rate, order_velocity'
            },
            delivery_risk_factors: {
                type: DataTypes.JSONB,
                allowNull: true,
                comment: 'Detailed delivery risk breakdown: avg_delivery_time, sla_target, delayed_orders_pct, carrier_performance, customer_complaints'
            },
            revenue_risk_factors: {
                type: DataTypes.JSONB,
                allowNull: true,
                comment: 'Detailed revenue risk breakdown: weekly_revenue, revenue_trend, profit_margin, sales_velocity, price_competitiveness'
            },

            // AI Prediction Data
            ai_prediction: {
                type: DataTypes.JSONB,
                allowNull: true,
                comment: '7-day forecast, confidence_score (0.85), stockout_probability, predicted_stockout_date, optimal_thresholds'
            },

            // Actionable Recommendations
            recommendations: {
                type: DataTypes.JSONB,
                allowNull: true,
                comment: 'Array of recommendations with action, category, priority, impact, effort, automated flag'
            },

            // Metadata
            assessed_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
                comment: 'Timestamp when risk assessment was performed'
            },
            acknowledged: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
                comment: 'Whether risk has been acknowledged by user'
            },
            acknowledged_by: {
                type: DataTypes.INTEGER,
                allowNull: true,
                comment: 'User ID who acknowledged the risk'
            },
            acknowledged_at: {
                type: DataTypes.DATE,
                allowNull: true,
                comment: 'When risk was acknowledged'
            },
            notes: {
                type: DataTypes.TEXT,
                allowNull: true,
                comment: 'User notes about risk acknowledgment or actions taken'
            }
        }, {
            sequelize,
            modelName: 'ProductRiskAssessment',
            tableName: 'product_risk_assessments',
            timestamps: true,
            underscored: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            indexes: [
                { fields: ['product_id'] },
                { fields: ['risk_level'] },
                { fields: ['overall_risk_score'], order: [['overall_risk_score', 'DESC']] },
                { fields: ['assessed_at'] },
                { fields: ['acknowledged'] },
                { fields: ['product_id', 'assessed_at'] }
            ]
        });
    }

    static associate(models) {
        // ProductRiskAssessment belongs to Inventory (Product)
        ProductRiskAssessment.belongsTo(models.Inventory, {
            foreignKey: 'product_id',
            as: 'product'
        });
    }

    /**
     * Helper: Calculate overall risk score from individual dimensions
     * Stock: 35%, Order: 30%, Delivery: 20%, Revenue: 15%
     */
    static calculateOverallRisk(stockRisk, orderRisk, deliveryRisk, revenueRisk) {
        const overall = (
            stockRisk * 0.35 +
            orderRisk * 0.30 +
            deliveryRisk * 0.20 +
            revenueRisk * 0.15
        );
        return Math.round(overall * 100) / 100; // Round to 2 decimals
    }

    /**
     * Helper: Classify risk level from overall score
     */
    static classifyRiskLevel(overallScore) {
        if (overallScore >= 8.0) return 'critical';
        if (overallScore >= 6.0) return 'high';
        if (overallScore >= 4.0) return 'medium';
        return 'low';
    }

    /**
     * Helper: Get color for risk level
     */
    static getRiskColor(riskLevel) {
        const colors = {
            critical: '#EF4444', // Red
            high: '#F97316',     // Orange
            medium: '#EAB308',   // Yellow
            low: '#22C55E'       // Green
        };
        return colors[riskLevel] || '#6B7280'; // Gray fallback
    }

    /**
     * Helper: Get emoji for risk level
     */
    static getRiskEmoji(riskLevel) {
        const emojis = {
            critical: '🔴',
            high: '🟠',
            medium: '🟡',
            low: '🟢'
        };
        return emojis[riskLevel] || '⚪';
    }

    /**
     * Instance method: Check if risk is critical
     */
    isCritical() {
        return this.risk_level === 'critical';
    }

    /**
     * Instance method: Check if risk needs immediate attention
     */
    needsAttention() {
        return this.risk_level === 'critical' || this.risk_level === 'high';
    }

    /**
     * Instance method: Get age of assessment in hours
     */
    getAssessmentAge() {
        const now = new Date();
        const assessed = new Date(this.assessed_at);
        return (now - assessed) / (1000 * 60 * 60);
    }

    /**
     * Instance method: Check if assessment is stale (>24 hours)
     */
    isStale() {
        return this.getAssessmentAge() > 24;
    }
}

module.exports = ProductRiskAssessment;
