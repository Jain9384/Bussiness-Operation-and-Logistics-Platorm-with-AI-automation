const db = require('../config/database');
const { Op } = require('sequelize');

/**
 * Evaluation Service
 * 
 * Continuous evaluation pipeline for AI assistant performance.
 * Monitors accuracy, latency, retrieval quality, and drift detection.
 */
class EvaluationService {
    constructor() {
        this.metricsCache = new Map();
        this.driftThresholds = {
            accuracy: 0.1, // 10% drop triggers alert
            latency: 0.25, // 25% increase triggers alert
            confidence: 0.15 // 15% drop triggers alert
        };
    }

    /**
     * Log evaluation metrics for an interaction
     */
    async logMetrics(interactionId, metrics) {
        try {
            const metricEntries = [];

            for (const [metricName, metricValue] of Object.entries(metrics)) {
                metricEntries.push({
                    interaction_id: interactionId,
                    metric_name: metricName,
                    metric_value: metricValue,
                    metric_type: this.getMetricType(metricName)
                });
            }

            // Batch insert
            const placeholders = metricEntries.map((_, i) =>
                `($${i * 4 + 1}, $${i * 4 + 2}, $${i * 4 + 3}, $${i * 4 + 4})`
            ).join(', ');

            const values = metricEntries.flatMap(m => [
                m.interaction_id,
                m.metric_name,
                m.metric_value,
                m.metric_type
            ]);

            await db.query(`
                INSERT INTO evaluation_metrics 
                (interaction_id, metric_name, metric_value, metric_type)
                VALUES ${placeholders}
            `, values);

            return { success: true, metricsLogged: metricEntries.length };

        } catch (error) {
            console.error('Log metrics error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Calculate retrieval precision and recall
     */
    async evaluateRetrieval(interactionId, retrievedDocs, relevantDocs) {
        const retrievedIds = new Set(retrievedDocs.map(d => d.id));
        const relevantIds = new Set(relevantDocs.map(d => d.id));

        const truePositives = [...retrievedIds].filter(id => relevantIds.has(id)).length;
        const precision = retrievedIds.size > 0 ? truePositives / retrievedIds.size : 0;
        const recall = relevantIds.size > 0 ? truePositives / relevantIds.size : 0;
        const f1Score = (precision + recall) > 0
            ? 2 * (precision * recall) / (precision + recall)
            : 0;

        await this.logMetrics(interactionId, {
            retrieval_precision: precision,
            retrieval_recall: recall,
            retrieval_f1_score: f1Score
        });

        return { precision, recall, f1Score };
    }

    /**
     * Calculate response quality metrics
     */
    async evaluateResponse(interactionId, response, expectedAnswer = null) {
        const metrics = {
            response_length: response.length,
            has_uncertainty: this.detectUncertainty(response),
            has_hallucination_markers: this.detectHallucination(response)
        };

        if (expectedAnswer) {
            metrics.exact_match = response.toLowerCase() === expectedAnswer.toLowerCase() ? 1 : 0;
            metrics.semantic_similarity = await this.calculateSemanticSimilarity(response, expectedAnswer);
        }

        await this.logMetrics(interactionId, metrics);
        return metrics;
    }

    /**
     * Detect uncertainty in responses
     */
    detectUncertainty(text) {
        const uncertaintyMarkers = [
            'i think', 'maybe', 'possibly', 'might be',
            'not sure', 'uncertain', 'probably', 'seems like'
        ];
        const lowerText = text.toLowerCase();
        return uncertaintyMarkers.some(marker => lowerText.includes(marker)) ? 1 : 0;
    }

    /**
     * Detect potential hallucinations
     */
    detectHallucination(text) {
        // Simple heuristics for potential hallucinations
        const hallucinationMarkers = [
            'according to my knowledge',
            'based on what i know',
            'i believe',
            'in my experience'
        ];
        const lowerText = text.toLowerCase();
        return hallucinationMarkers.some(marker => lowerText.includes(marker)) ? 1 : 0;
    }

    /**
     * Calculate semantic similarity (placeholder - use embeddings)
     */
    async calculateSemanticSimilarity(text1, text2) {
        // TODO: Use embedding cosine similarity
        // For now, use Jaccard similarity
        const tokens1 = new Set(text1.toLowerCase().split(/\s+/));
        const tokens2 = new Set(text2.toLowerCase().split(/\s+/));

        const intersection = new Set([...tokens1].filter(x => tokens2.has(x)));
        const union = new Set([...tokens1, ...tokens2]);

        return union.size > 0 ? intersection.size / union.size : 0;
    }

    /**
     * Get performance summary for a time period
     */
    async getPerformanceSummary(days = 7) {
        const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

        try {
            const result = await db.query(`
                SELECT 
                    COUNT(DISTINCT i.id) as total_interactions,
                    AVG(i.confidence) as avg_confidence,
                    AVG(i.latency_ms) as avg_latency_ms,
                    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY i.latency_ms) as p50_latency,
                    PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY i.latency_ms) as p95_latency,
                    COUNT(CASE WHEN i.confidence < 0.7 THEN 1 END) as low_confidence_count,
                    COUNT(DISTINCT DATE(i.created_at)) as active_days
                FROM ai_interactions i
                WHERE i.created_at >= $1
            `, [startDate]);

            const metrics = result.rows[0];

            // Get metric averages
            const metricAverages = await db.query(`
                SELECT 
                    metric_name,
                    AVG(metric_value) as avg_value,
                    STDDEV(metric_value) as stddev_value
                FROM evaluation_metrics
                WHERE measured_at >= $1
                GROUP BY metric_name
            `, [startDate]);

            return {
                period: `${days} days`,
                interactions: metrics,
                metric_averages: metricAverages.rows
            };

        } catch (error) {
            console.error('Performance summary error:', error);
            return { error: error.message };
        }
    }

    /**
     * Detect performance drift
     */
    async detectDrift(metricName, windowDays = 7) {
        try {
            const currentPeriod = new Date(Date.now() - windowDays * 24 * 60 * 60 * 1000);
            const baselinePeriod = new Date(Date.now() - 2 * windowDays * 24 * 60 * 60 * 1000);

            // Get current metrics
            const current = await db.query(`
                SELECT AVG(metric_value) as avg_value
                FROM evaluation_metrics
                WHERE metric_name = $1 AND measured_at >= $2
            `, [metricName, currentPeriod]);

            // Get baseline metrics
            const baseline = await db.query(`
                SELECT AVG(metric_value) as avg_value
                FROM evaluation_metrics
                WHERE metric_name = $1 
                  AND measured_at >= $2 
                  AND measured_at < $3
            `, [metricName, baselinePeriod, currentPeriod]);

            const currentValue = parseFloat(current.rows[0]?.avg_value || 0);
            const baselineValue = parseFloat(baseline.rows[0]?.avg_value || 0);

            if (baselineValue === 0) {
                return { drift: false, reason: 'Insufficient baseline data' };
            }

            const percentageChange = Math.abs((currentValue - baselineValue) / baselineValue);
            const threshold = this.driftThresholds[metricName] || 0.1;

            const driftDetected = percentageChange > threshold;

            if (driftDetected) {
                // Log drift alert
                await this.logDriftAlert(metricName, currentValue, baselineValue, percentageChange);
            }

            return {
                drift: driftDetected,
                metricName,
                currentValue,
                baselineValue,
                percentageChange: percentageChange * 100,
                threshold: threshold * 100
            };

        } catch (error) {
            console.error('Drift detection error:', error);
            return { error: error.message };
        }
    }

    /**
     * Log drift alert
     */
    async logDriftAlert(metricName, currentValue, baselineValue, change) {
        try {
            await db.query(`
                INSERT INTO optimization_triggers 
                (trigger_name, trigger_type, threshold_value, current_value, status, triggered_at)
                VALUES ($1, $2, $3, $4, 'triggered', NOW())
            `, [
                `Drift detected: ${metricName}`,
                'drift_detected',
                baselineValue,
                currentValue
            ]);

            console.warn(`⚠️  Drift detected for ${metricName}: ${(change * 100).toFixed(2)}% change`);

        } catch (error) {
            console.error('Log drift alert error:', error);
        }
    }

    /**
     * Generate evaluation report
     */
    async generateReport(days = 30) {
        const summary = await this.getPerformanceSummary(days);

        // Check for drift across key metrics
        const driftChecks = await Promise.all([
            this.detectDrift('response_accuracy', days),
            this.detectDrift('avg_latency_ms', days),
            this.detectDrift('avg_confidence', days)
        ]);

        // Get feedback stats
        const feedbackStats = await db.query(`
            SELECT 
                AVG(rating) as avg_rating,
                COUNT(*) as total_feedback,
                COUNT(CASE WHEN rating >= 4 THEN 1 END) as positive_count,
                COUNT(CASE WHEN rating <= 2 THEN 1 END) as negative_count
            FROM ai_feedback
            WHERE created_at >= NOW() - INTERVAL '${days} days'
        `);

        return {
            period: `Last ${days} days`,
            performance: summary,
            drift_analysis: driftChecks,
            feedback: feedbackStats.rows[0],
            generated_at: new Date()
        };
    }

    /**
     * Get metric type from name
     */
    getMetricType(metricName) {
        if (metricName.includes('accuracy') || metricName.includes('precision') || metricName.includes('recall')) {
            return 'accuracy';
        }
        if (metricName.includes('latency')) {
            return 'latency';
        }
        if (metricName.includes('cost')) {
            return 'cost';
        }
        return 'other';
    }
}

// Export singleton instance
module.exports = new EvaluationService();
