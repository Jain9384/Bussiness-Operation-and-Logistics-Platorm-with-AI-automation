const productRiskService = require('../services/productRiskService');
const { ProductRiskAssessment, Inventory } = require('../config/database');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

/**
 * Product Risk Controller
 * Handles API requests for product risk assessment
 */

/**
 * GET /api/products/risk-assessment
 * Get all products with risk assessments
 */
exports.getAllProductRisks = async (req, res) => {
    try {
        const {
            risk_level,
            category,
            min_score,
            max_score,
            sort = 'overall_risk_score',
            order = 'desc',
            page = 1,
            limit = 20
        } = req.query;

        // Build where clause
        const where = {};

        if (risk_level) {
            where.risk_level = risk_level;
        }

        if (min_score) {
            where.overall_risk_score = {
                [Op.gte]: parseFloat(min_score)
            };
        }

        if (max_score) {
            where.overall_risk_score = {
                ...where.overall_risk_score,
                [Op.lte]: parseFloat(max_score)
            };
        }

        // Build product where clause
        const productWhere = {};
        if (category) {
            productWhere.category = category;
        }

        // Pagination
        const offset = (parseInt(page) - 1) * parseInt(limit);

        // Fetch assessments with product details
        const { count, rows: assessments } = await ProductRiskAssessment.findAndCountAll({
            where,
            include: [{
                model: Inventory,
                as: 'product',
                where: productWhere,
                required: true
            }],
            order: [[sort, order.toUpperCase()]],
            limit: parseInt(limit),
            offset
        });

        // Get latest assessment for each product (group by product_id)
        const latestAssessments = [];
        const seenProducts = new Set();

        for (const assessment of assessments) {
            if (!seenProducts.has(assessment.product_id)) {
                seenProducts.add(assessment.product_id);
                latestAssessments.push(assessment);
            }
        }

        res.json({
            success: true,
            data: latestAssessments,
            pagination: {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(count / parseInt(limit))
            }
        });
    } catch (error) {
        logger.error('Error fetching product risk assessments:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch product risk assessments',
            error: error.message
        });
    }
};

/**
 * GET /api/products/:id/risk-details
 * Get detailed risk assessment for a specific product
 */
exports.getProductRiskDetails = async (req, res) => {
    try {
        const { id } = req.params;

        const assessment = await productRiskService.getLatestAssessment(parseInt(id));

        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: 'No risk assessment found for this product'
            });
        }

        res.json({
            success: true,
            data: assessment
        });
    } catch (error) {
        logger.error(`Error fetching risk details for product ${req.params.id}:`, error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch product risk details',
            error: error.message
        });
    }
};

/**
 * GET /api/products/:id/risk-history
 * Get historical risk assessments for a product
 */
exports.getProductRiskHistory = async (req, res) => {
    try {
        const { id } = req.params;
        const { days = 30 } = req.query;

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(days));

        const history = await ProductRiskAssessment.findAll({
            where: {
                product_id: parseInt(id),
                assessed_at: {
                    [Op.gte]: startDate
                }
            },
            order: [['assessed_at', 'ASC']],
            attributes: [
                'assessed_at',
                'overall_risk_score',
                'stock_risk_score',
                'order_risk_score',
                'delivery_risk_score',
                'revenue_risk_score',
                'risk_level'
            ]
        });

        res.json({
            success: true,
            data: history,
            period: {
                days: parseInt(days),
                start: startDate,
                end: new Date()
            }
        });
    } catch (error) {
        logger.error(`Error fetching risk history for product ${req.params.id}:`, error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch product risk history',
            error: error.message
        });
    }
};

/**
 * POST /api/products/:id/assess-risk
 * Trigger immediate risk assessment for a specific product
 */
exports.assessProductRisk = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if product exists
        const product = await Inventory.findByPk(parseInt(id));
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Perform risk assessment
        const assessment = await productRiskService.assessProductRisk(parseInt(id));

        res.json({
            success: true,
            message: 'Risk assessment completed',
            data: assessment
        });
    } catch (error) {
        logger.error(`Error assessing risk for product ${req.params.id}:`, error);
        res.status(500).json({
            success: false,
            message: 'Failed to assess product risk',
            error: error.message
        });
    }
};

/**
 * POST /api/products/assess-all
 * Trigger bulk risk assessment for all products
 * Admin only
 */
exports.assessAllProducts = async (req, res) => {
    try {
        // Start assessment asynchronously
        productRiskService.assessAllProducts()
            .then(results => {
                logger.info('Bulk assessment completed:', results);
            })
            .catch(error => {
                logger.error('Bulk assessment failed:', error);
            });

        res.json({
            success: true,
            message: 'Bulk risk assessment started',
            status: 'processing'
        });
    } catch (error) {
        logger.error('Error starting bulk assessment:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to start bulk assessment',
            error: error.message
        });
    }
};

/**
 * PUT /api/products/:id/acknowledge-risk
 * Mark risk as acknowledged by user
 */
exports.acknowledgeRisk = async (req, res) => {
    try {
        const { id } = req.params;
        const { notes } = req.body;
        const userId = req.user?.user_id || null;

        const assessment = await productRiskService.getLatestAssessment(parseInt(id));

        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: 'No risk assessment found for this product'
            });
        }

        // Update acknowledgment
        assessment.acknowledged = true;
        assessment.acknowledged_by = userId;
        assessment.acknowledged_at = new Date();
        assessment.notes = notes || null;
        await assessment.save();

        res.json({
            success: true,
            message: 'Risk acknowledged successfully',
            data: assessment
        });
    } catch (error) {
        logger.error(`Error acknowledging risk for product ${req.params.id}:`, error);
        res.status(500).json({
            success: false,
            message: 'Failed to acknowledge risk',
            error: error.message
        });
    }
};

/**
 * POST /api/products/:id/execute-recommendation
 * Execute a specific recommendation
 */
exports.executeRecommendation = async (req, res) => {
    try {
        const { id } = req.params;
        const { recommendation_index, executed_by } = req.body;

        const assessment = await productRiskService.getLatestAssessment(parseInt(id));

        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: 'No risk assessment found for this product'
            });
        }

        // Get the recommendation
        const recommendations = assessment.recommendations || [];
        const recommendation = recommendations[recommendation_index];

        if (!recommendation) {
            return res.status(404).json({
                success: false,
                message: 'Recommendation not found'
            });
        }

        // Mark as executed
        recommendation.executed = true;
        recommendation.executed_by = executed_by || req.user?.user_id;
        recommendation.executed_at = new Date();

        // Update assessment
        assessment.recommendations = recommendations;
        await assessment.save();

        // TODO: Implement actual recommendation execution logic
        // For example, if recommendation is to reorder, create a purchase order

        res.json({
            success: true,
            message: 'Recommendation executed successfully',
            data: {
                recommendation,
                assessment
            }
        });
    } catch (error) {
        logger.error(`Error executing recommendation for product ${req.params.id}:`, error);
        res.status(500).json({
            success: false,
            message: 'Failed to execute recommendation',
            error: error.message
        });
    }
};

/**
 * GET /api/products/risk-summary
 * Get summary statistics of product risks
 */
exports.getRiskSummary = async (req, res) => {
    try {
        const { sequelize } = require('../config/database');

        const summary = await sequelize.query(`
            SELECT 
                COUNT(*) as total_products,
                SUM(CASE WHEN risk_level = 'critical' THEN 1 ELSE 0 END) as critical_count,
                SUM(CASE WHEN risk_level = 'high' THEN 1 ELSE 0 END) as high_count,
                SUM(CASE WHEN risk_level = 'medium' THEN 1 ELSE 0 END) as medium_count,
                SUM(CASE WHEN risk_level = 'low' THEN 1 ELSE 0 END) as low_count,
                AVG(overall_risk_score) as avg_risk_score,
                AVG(stock_risk_score) as avg_stock_risk,
                AVG(order_risk_score) as avg_order_risk,
                AVG(delivery_risk_score) as avg_delivery_risk,
                AVG(revenue_risk_score) as avg_revenue_risk
            FROM (
                SELECT DISTINCT ON (product_id) *
                FROM product_risk_assessments
                ORDER BY product_id, assessed_at DESC
            ) as latest_assessments
        `, {
            type: sequelize.QueryTypes.SELECT
        });

        const stats = summary[0];

        res.json({
            success: true,
            data: {
                total_products: parseInt(stats.total_products || 0),
                risk_distribution: {
                    critical: parseInt(stats.critical_count || 0),
                    high: parseInt(stats.high_count || 0),
                    medium: parseInt(stats.medium_count || 0),
                    low: parseInt(stats.low_count || 0)
                },
                average_scores: {
                    overall: parseFloat(stats.avg_risk_score || 0).toFixed(2),
                    stock: parseFloat(stats.avg_stock_risk || 0).toFixed(2),
                    order: parseFloat(stats.avg_order_risk || 0).toFixed(2),
                    delivery: parseFloat(stats.avg_delivery_risk || 0).toFixed(2),
                    revenue: parseFloat(stats.avg_revenue_risk || 0).toFixed(2)
                }
            }
        });
    } catch (error) {
        logger.error('Error fetching risk summary:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch risk summary',
            error: error.message
        });
    }
};
