/**
 * Unified Risk Service
 * Core logic for creating, filtering, and managing unified risks
 */
const { UnifiedRisk, RiskMitigation, RiskPrediction, RiskMetric } = require('../models');
const { RiskCollectorManager } = require('./unifiedRiskCollectors');
const UnifiedRiskPredictor = require('./unifiedRiskPredictor');
const UnifiedMitigationEngine = require('./unifiedMitigationEngine');
const { Op } = require('sequelize');

class UnifiedRiskService {

    static async createRisk(riskData, autoMitigate = true) {
        // Prevent duplicate spam
        const existing = await UnifiedRisk.findOne({
            where: {
                source_module: riskData.source_module,
                source_entity_id: riskData.source_entity_id,
                sub_category: riskData.sub_category,
                status: { [Op.in]: ['active', 'acknowledged', 'mitigating'] }
            }
        });

        if (existing) {
            existing.occurrence_count += 1;
            existing.risk_score = Math.max(existing.risk_score, riskData.impact_score * riskData.probability || 5.0);
            await existing.save();
            return existing;
        }

        // Auto-generate AI recommendations if not provided
        if (!riskData.ai_recommendations || riskData.ai_recommendations.length === 0) {
            riskData.ai_recommendations = UnifiedMitigationEngine.generateRecommendations(riskData);
        }

        const risk = await UnifiedRisk.create(riskData);

        // Auto-mitigation
        if (autoMitigate && ['high', 'critical'].includes(risk.severity)) {
            await this._triggerAutoMitigation(risk);
        }

        // Check for correlations async
        this._detectCorrelations(risk);

        return risk;
    }

    static async getRisks(filters = {}) {
        const { category, severity, status, source_module, min_score, max_score, predictive_only, search, sort_by = 'risk_score', page = 1, page_size = 20 } = filters;

        const where = {};

        if (category) where.category = category;
        if (severity) where.severity = severity;
        if (status) where.status = status;
        if (source_module) where.source_module = source_module;

        if (min_score || max_score) {
            // Note: Virtual column, filtering in JS or mapping to impact*prob
        }

        if (predictive_only === 'true' || predictive_only === true) {
            where.predicted_at = { [Op.not]: null };
        }

        if (search) {
            where[Op.or] = [
                { title: { [Op.iLike]: `%${search}%` } },
                { description: { [Op.iLike]: `%${search}%` } },
                { risk_number: { [Op.iLike]: `%${search}%` } }
            ];
        }

        let order = [];
        if (sort_by === 'risk_score') {
            order = [['detected_at', 'DESC']]; // Can't sort virtual directly in DB without raw query, so fallback to date
        } else if (sort_by === 'detected_at') {
            order = [['detected_at', 'DESC']];
        } else {
            order = [['created_at', 'DESC']];
        }

        const offset = (page - 1) * page_size;
        const limit = page_size;

        const { count, rows } = await UnifiedRisk.findAndCountAll({
            where,
            order,
            limit,
            offset,
            include: [{ model: RiskMitigation, as: 'mitigations' }]
        });

        // If sorting by risk score (virtual), sort in memory
        if (sort_by === 'risk_score') {
            rows.sort((a, b) => parseFloat(b.risk_score) - parseFloat(a.risk_score));
        }

        return { items: rows, total: count };
    }

    static async getDashboardStats() {
        const activeRisks = await UnifiedRisk.count({ where: { status: 'active' } });
        const criticalAlerts = await UnifiedRisk.count({ where: { status: 'active', severity: 'critical' } });

        // Custom query to get weighted average of probability * impact_score
        const risks = await UnifiedRisk.findAll({ where: { status: 'active' }, attributes: ['probability', 'impact_score', 'category'] });

        let totalScore = 0;
        let highPriorityCount = 0;
        const categoryBreakdown = {};

        for (const r of risks) {
            const score = (r.probability || 0.5) * (r.impact_score || 5);
            totalScore += score;
            if (score >= 7.0) highPriorityCount++;

            categoryBreakdown[r.category] = (categoryBreakdown[r.category] || 0) + 1;
        }

        const avgScore = risks.length > 0 ? (totalScore / risks.length) : 0;

        const upcomingRisks = await RiskPrediction.count({
            where: {
                prediction_horizon: {
                    [Op.lte]: new Date(new Date().getTime() + (24 * 60 * 60 * 1000))
                }
            }
        });

        return {
            overall_risk_score: parseFloat(avgScore.toFixed(1)),
            overall_change_percent: -2.4, // Mock trend
            active_risks: activeRisks,
            active_change_percent: -5.2,
            high_priority: highPriorityCount,
            high_priority_change_percent: 0.0,
            critical_alerts: criticalAlerts,
            critical_change_percent: 0.0,
            category_breakdown: categoryBreakdown,
            predictive_alerts_24h: upcomingRisks,
            trend_direction: "improving"
        };
    }

    static async getRiskTimeline(hours = 24) {
        // Fetch historical risk metrics to build a trend chart
        let since = new Date();
        since.setHours(since.getHours() - hours);

        const metrics = await RiskMetric.findAll({
            where: {
                created_at: { [Op.gte]: since }
            },
            order: [['metric_date', 'ASC'], ['metric_hour', 'ASC']]
        });

        return metrics.map(m => {
            const d = new Date(m.metric_date);
            d.setHours(m.metric_hour || 0);
            return {
                timestamp: d.toISOString(),
                count: m.active_risks_count || 0,
                avg_score: m.overall_risk_score ? parseFloat(m.overall_risk_score) : 0
            };
        });
    }

    static async applyMitigation(risk_id, mitigationData, userId) {
        const risk = await UnifiedRisk.findByPk(risk_id);
        if (!risk) throw new Error('Risk not found');

        const mitigation = await RiskMitigation.create({
            risk_id,
            mitigation_type: mitigationData.type || 'manual',
            action_taken: mitigationData.action,
            executed_by: userId,
            executed_at: new Date(),
            execution_status: 'in_progress'
        });

        risk.status = 'mitigating';
        await risk.save();

        const result = await UnifiedMitigationEngine.executeMitigation(mitigation);

        mitigation.execution_result = result.details;
        mitigation.execution_status = result.success ? 'completed' : 'failed';
        mitigation.actual_outcome = result.actual_outcome;

        if (result.resolved) {
            risk.status = 'resolved';
            risk.resolved_at = new Date();
            await risk.save();
            mitigation.resolved_risk = true;
        }

        await mitigation.save();
        return mitigation;
    }

    static async runCollectors() {
        const risksData = await RiskCollectorManager.collectAll();
        const createdRisks = [];
        for (const data of risksData) {
            const risk = await this.createRisk(data);
            createdRisks.push(risk);
        }
        return createdRisks;
    }

    static async runPredictors(horizonHours = 24) {
        const predictions = await UnifiedRiskPredictor.predictUpcomingRisks(horizonHours);

        for (const pred of predictions) {
            await RiskPrediction.create({
                category: pred.category,
                sub_category: pred.sub_category,
                prediction_horizon: pred.horizon_date,
                predicted_risk_score: pred.score,
                confidence_interval: pred.confidence,
                contributing_factors: pred.factors,
                model_version: '3.2.0'
            });
        }
        return predictions;
    }

    static async _triggerAutoMitigation(risk) {
        if (!risk.ai_recommendations || risk.ai_recommendations.length === 0) return;

        const bestAction = risk.ai_recommendations[0];
        if (bestAction && bestAction.auto_executable) {
            const mitigation = await RiskMitigation.create({
                risk_id: risk.risk_id,
                mitigation_type: 'auto',
                action_taken: bestAction.action,
                ai_recommended: true,
                ai_confidence: bestAction.confidence,
                execution_status: 'pending'
            });

            // Execute async
            setImmediate(async () => {
                const result = await UnifiedMitigationEngine.executeMitigation(mitigation);
                mitigation.execution_status = result.success ? 'completed' : 'failed';
                mitigation.execution_result = result.details;

                if (result.resolved) {
                    risk.status = 'resolved';
                    risk.resolved_at = new Date();
                    await risk.save();
                    mitigation.resolved_risk = true;
                }
                await mitigation.save();
            });
        }
    }

    static async _detectCorrelations(risk) {
        setImmediate(async () => {
            const related = await UnifiedRisk.findAll({
                where: {
                    risk_id: { [Op.ne]: risk.risk_id },
                    status: 'active',
                    [Op.or]: [
                        { category: risk.category },
                        { warehouse_location: risk.warehouse_location }
                    ],
                    detected_at: { [Op.gte]: new Date(new Date().getTime() - 24 * 60 * 60 * 1000) }
                },
                limit: 5
            });

            if (related && related.length > 0) {
                risk.related_risks = related.map(r => r.risk_id);
                risk.correlation_score = 0.75;
                await risk.save();
            }
        });
    }
}

module.exports = UnifiedRiskService;
