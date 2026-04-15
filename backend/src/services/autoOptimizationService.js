const evaluationService = require('./evaluationService');
const costMonitoringService = require('./costMonitoringService');
const promptVersioningService = require('./promptVersioningService');
const reviewQueueService = require('./reviewQueueService');
const db = require('../config/database');

/**
 * Auto-Optimization Service
 * 
 * Monitors performance metrics and triggers automated optimization actions.
 */
class AutoOptimizationService {
    constructor() {
        this.triggers = {
            accuracy_drop: {
                threshold: 0.85, // Trigger if accuracy drops below 85%
                action: 'prompt_optimization'
            },
            latency_spike: {
                threshold: 2000, // Trigger if P95 latency > 2000ms
                action: 'model_downgrade'
            },
            cost_spike: {
                threshold: 1.5, // Trigger if cost increases 50%
                action: 'budget_alert'
            },
            low_confidence: {
                threshold: 0.2, // Trigger if >20% responses have low confidence
                action: 'prompt_refinement'
            }
        };

        this.checkInterval = null;
    }

    /**
     * Start automated monitoring
     */
    startMonitoring(intervalMinutes = 60) {
        if (this.checkInterval) {
            return { success: false, error: 'Monitoring already running' };
        }

        console.log(`✓ Starting auto-optimization monitoring (every ${intervalMinutes} minutes)`);

        this.checkInterval = setInterval(async () => {
            await this.runChecks();
        }, intervalMinutes * 60 * 1000);

        // Run initial check
        this.runChecks();

        return { success: true, interval: intervalMinutes };
    }

    /**
     * Stop automated monitoring
     */
    stopMonitoring() {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
            this.checkInterval = null;
            console.log('✓ Stopped auto-optimization monitoring');
            return { success: true };
        }
        return { success: false, error: 'Monitoring not running' };
    }

    /**
     * Run all optimization checks
     */
    async runChecks() {
        console.log('🔍 Running auto-optimization checks...');

        const results = [];

        try {
            // Check 1: Accuracy drift
            const accuracyCheck = await this.checkAccuracyDrift();
            if (accuracyCheck.triggered) {
                results.push(accuracyCheck);
                await this.handleAccuracyDrift(accuracyCheck);
            }

            // Check 2: Latency spike
            const latencyCheck = await this.checkLatencySpike();
            if (latencyCheck.triggered) {
                results.push(latencyCheck);
                await this.handleLatencySpike(latencyCheck);
            }

            // Check 3: Cost spike
            const costCheck = await this.checkCostSpike();
            if (costCheck.triggered) {
                results.push(costCheck);
                await this.handleCostSpike(costCheck);
            }

            // Check 4: Low confidence rate
            const confidenceCheck = await this.checkLowConfidenceRate();
            if (confidenceCheck.triggered) {
                results.push(confidenceCheck);
                await this.handleLowConfidence(confidenceCheck);
            }

            if (results.length === 0) {
                console.log('✓ All metrics within normal range');
            }

            return { success: true, triggers: results };

        } catch (error) {
            console.error('Auto-optimization check error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Check for accuracy drift
     */
    async checkAccuracyDrift() {
        const driftResult = await evaluationService.detectDrift('response_accuracy', 7);

        if (driftResult.drift) {
            return {
                triggered: true,
                type: 'accuracy_drop',
                currentValue: driftResult.currentValue,
                baselineValue: driftResult.baselineValue,
                change: driftResult.percentageChange
            };
        }

        return { triggered: false };
    }

    /**
     * Handle accuracy drift
     */
    async handleAccuracyDrift(check) {
        console.warn(`⚠️  Accuracy drift detected: ${check.change.toFixed(1)}% change`);

        // Log trigger
        await this.logTrigger('accuracy_drop', check.currentValue, check.baselineValue, 'Initiating prompt review');

        // Create review task for administrators
        // This could send notifications,queue prompt improvements, etc.
        console.log('→ Action: Flagging for prompt optimization review');
    }

    /**
     * Check for latency spike
     */
    async checkLatencySpike() {
        const summary = await evaluationService.getPerformanceSummary(7);
        const p95Latency = parseFloat(summary.interactions?.p95_latency || 0);

        if (p95Latency > this.triggers.latency_spike.threshold) {
            return {
                triggered: true,
                type: 'latency_spike',
                currentValue: p95Latency,
                threshold: this.triggers.latency_spike.threshold
            };
        }

        return { triggered: false };
    }

    /**
     * Handle latency spike
     */
    async handleLatencySpike(check) {
        console.warn(`⚠️  Latency spike detected: P95 = ${check.currentValue}ms`);

        await this.logTrigger('latency_spike', check.currentValue, check.threshold, 'Considering model downgrade');

        // Suggest switching to faster model
        console.log('→ Action: Consider switching to gpt-4o-mini for faster responses');
    }

    /**
     * Check for cost spike
     */
    async checkCostSpike() {
        const costSummary = await costMonitoringService.getCostSummary(7);

        if (!costSummary.total_cost) return { triggered: false };

        const currentCost = parseFloat(costSummary.total_cost);

        // Get previous period cost
        const previousSummary = await costMonitoringService.getCostSummary(14);
        const previousCost = parseFloat(previousSummary.total_cost) - currentCost;

        if (previousCost > 0) {
            const increase = (currentCost - previousCost) / previousCost;

            if (increase > this.triggers.cost_spike.threshold) {
                return {
                    triggered: true,
                    type: 'cost_spike',
                    currentValue: currentCost,
                    baselineValue: previousCost,
                    increase: increase * 100
                };
            }
        }

        return { triggered: false };
    }

    /**
     * Handle cost spike
     */
    async handleCostSpike(check) {
        console.warn(`⚠️  Cost spike detected: ${check.increase.toFixed(1)}% increase`);

        await this.logTrigger('cost_spike', check.currentValue, check.baselineValue, 'Analyzing cost drivers');

        // Get optimization recommendations
        const recommendations = await costMonitoringService.recommendOptimizations();

        console.log('→ Action: Cost optimization recommendations generated');
        recommendations.forEach(rec => {
            console.log(`  • ${rec.message}`);
        });
    }

    /**
     * Check low confidence rate
     */
    async checkLowConfidenceRate() {
        const summary = await evaluationService.getPerformanceSummary(7);
        const totalInteractions = parseInt(summary.interactions?.total_interactions || 0);
        const lowConfidenceCount = parseInt(summary.interactions?.low_confidence_count || 0);

        if (totalInteractions > 0) {
            const lowConfidenceRate = lowConfidenceCount / totalInteractions;

            if (lowConfidenceRate > this.triggers.low_confidence.threshold) {
                return {
                    triggered: true,
                    type: 'low_confidence',
                    currentValue: lowConfidenceRate,
                    threshold: this.triggers.low_confidence.threshold,
                    count: lowConfidenceCount,
                    total: totalInteractions
                };
            }
        }

        return { triggered: false };
    }

    /**
     * Handle low confidence rate
     */
    async handleLowConfidence(check) {
        console.warn(`⚠️  High low-confidence rate: ${(check.currentValue * 100).toFixed(1)}%`);

        await this.logTrigger('low_confidence', check.currentValue, check.threshold, 'Reviewing prompt effectiveness');

        console.log('→ Action: Flagging prompts for refinement');
    }

    /**
     * Log optimization trigger
     */
    async logTrigger(triggerType, currentValue, thresholdValue, actionTaken) {
        try {
            await db.query(`
                INSERT INTO optimization_triggers 
                (trigger_name, trigger_type, threshold_value, current_value, status, action_taken, triggered_at)
                VALUES ($1, $2, $3, $4, 'triggered', $5, NOW())
            `, [
                `Auto-optimization: ${triggerType}`,
                triggerType,
                thresholdValue,
                currentValue,
                actionTaken
            ]);

        } catch (error) {
            console.error('Log trigger error:', error);
        }
    }

    /**
     * Get optimization history
     */
    async getOptimizationHistory(days = 30) {
        const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

        try {
            const result = await db.query(`
                SELECT *
                FROM optimization_triggers
                WHERE triggered_at >= $1
                ORDER BY triggered_at DESC
            `, [startDate]);

            return result.rows;

        } catch (error) {
            console.error('Get optimization history error:', error);
            return [];
        }
    }
}

// Export singleton instance
module.exports = new AutoOptimizationService();
