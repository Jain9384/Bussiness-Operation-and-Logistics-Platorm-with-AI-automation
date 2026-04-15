const db = require('../config/database');
const { encoding_for_model } = require('tiktoken');

/**
 * Cost Monitoring Service
 * 
 * Tracks token usage, API costs, and budget management.
 * Provides alerts when thresholds are exceeded.
 */
class CostMonitoringService {
    constructor() {
        // OpenAI pricing (as of 2024)
        this.pricing = {
            'gpt-4o': {
                prompt: 0.005 / 1000, // $0.005 per 1K tokens
                completion: 0.015 / 1000
            },
            'gpt-4o-mini': {
                prompt: 0.00015 / 1000, // $0.00015 per 1K tokens
                completion: 0.0006 / 1000
            },
            'text-embedding-3-small': {
                prompt: 0.00002 / 1000, // $0.00002 per 1K tokens
                completion: 0
            },
            'text-embedding-3-large': {
                prompt: 0.00013 / 1000,
                completion: 0
            }
        };

        this.tokenizer = null;
    }

    /**
     * Initialize tokenizer for accurate token counting
     */
    getTokenizer(model = 'gpt-4o-mini') {
        if (!this.tokenizer) {
            try {
                this.tokenizer = encoding_for_model(model);
            } catch (error) {
                console.warn('Could not load tokenizer, using approximation');
            }
        }
        return this.tokenizer;
    }

    /**
     * Count tokens in text
     */
    countTokens(text, model = 'gpt-4o-mini') {
        const tokenizer = this.getTokenizer(model);

        if (tokenizer) {
            return tokenizer.encode(text).length;
        }

        // Fallback: approximate (1 token ≈ 4 characters)
        return Math.ceil(text.length / 4);
    }

    /**
     * Log token usage and calculate cost
     */
    async logUsage(interactionId, model, promptTokens, completionTokens, userId = null) {
        try {
            const pricing = this.pricing[model] || this.pricing['gpt-4o-mini'];

            const estimatedCost =
                (promptTokens * pricing.prompt) +
                (completionTokens * pricing.completion);

            await db.query(`
                INSERT INTO token_usage 
                (interaction_id, model, prompt_tokens, completion_tokens, estimated_cost, user_id)
                VALUES ($1, $2, $3, $4, $5, $6)
            `, [interactionId, model, promptTokens, completionTokens, estimatedCost, userId]);

            // Update budget tracking
            await this.updateBudgets(estimatedCost);

            return {
                success: true,
                tokens: { prompt: promptTokens, completion: completionTokens },
                cost: estimatedCost
            };

        } catch (error) {
            console.error('Log usage error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Update budget trackers
     */
    async updateBudgets(cost) {
        const now = new Date();

        // Daily budget
        const dayStart = new Date(now.setHours(0, 0, 0, 0));
        const dayEnd = new Date(now.setHours(23, 59, 59, 999));

        // Weekly budget
        const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
        weekStart.setHours(0, 0, 0, 0);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 7);

        // Monthly budget
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

        const budgetUpdates = [
            { type: 'daily', start: dayStart, end: dayEnd, threshold: 50 }, // $50/day
            { type: 'weekly', start: weekStart, end: weekEnd, threshold: 300 }, // $300/week
            { type: 'monthly', start: monthStart, end: monthEnd, threshold: 1000 } // $1000/month
        ];

        for (const budget of budgetUpdates) {
            await db.query(`
                INSERT INTO budget_alerts 
                (threshold_type, threshold_amount, current_amount, period_start, period_end, last_checked)
                VALUES ($1, $2, $3, $4, $5, NOW())
                ON CONFLICT (threshold_type, period_start, period_end)
                DO UPDATE SET 
                    current_amount = budget_alerts.current_amount + $3,
                    last_checked = NOW()
            `, [budget.type, budget.threshold, cost, budget.start, budget.end]);

            // Check if alert should be sent
            await this.checkBudgetAlert(budget.type);
        }
    }

    /**
     * Check and send budget alerts
     */
    async checkBudgetAlert(thresholdType) {
        try {
            const result = await db.query(`
                SELECT *
                FROM budget_alerts
                WHERE threshold_type = $1
                  AND period_end > NOW()
                  AND alert_sent = FALSE
                  AND current_amount >= threshold_amount * 0.8
                ORDER BY period_start DESC
                LIMIT 1
            `, [thresholdType]);

            if (result.rows.length > 0) {
                const alert = result.rows[0];
                const percentageUsed = (alert.current_amount / alert.threshold_amount * 100).toFixed(1);

                console.warn(`
                    ⚠️  BUDGET ALERT: ${thresholdType.toUpperCase()}
                    Used: $${alert.current_amount.toFixed(2)} / $${alert.threshold_amount} (${percentageUsed}%)
                    Period: ${alert.period_start.toISOString().split('T')[0]} to ${alert.period_end.toISOString().split('T')[0]}
                `);

                // Mark alert as sent
                await db.query(`
                    UPDATE budget_alerts
                    SET alert_sent = TRUE
                    WHERE id = $1
                `, [alert.id]);

                // Send notification (email/SMS)
                // await notificationService.sendBudgetAlert(alert);
            }

        } catch (error) {
            console.error('Check budget alert error:', error);
        }
    }

    /**
     * Get cost summary
     */
    async getCostSummary(days = 30) {
        const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

        try {
            const result = await db.query(`
                SELECT 
                    model,
                    COUNT(*) as request_count,
                    SUM(prompt_tokens) as total_prompt_tokens,
                    SUM(completion_tokens) as total_completion_tokens,
                    SUM(total_tokens) as total_tokens,
                    SUM(estimated_cost) as total_cost,
                    AVG(estimated_cost) as avg_cost_per_request
                FROM token_usage
                WHERE created_at >= $1
                GROUP BY model
                ORDER BY total_cost DESC
            `, [startDate]);

            const totalCost = result.rows.reduce((sum, row) => sum + parseFloat(row.total_cost), 0);

            // Daily breakdown
            const dailyBreakdown = await db.query(`
                SELECT 
                    DATE(created_at) as date,
                    SUM(estimated_cost) as daily_cost,
                    COUNT(*) as daily_requests
                FROM token_usage
                WHERE created_at >= $1
                GROUP BY DATE(created_at)
                ORDER BY date DESC
            `, [startDate]);

            return {
                period: `Last ${days} days`,
                total_cost: totalCost.toFixed(4),
                by_model: result.rows,
                daily_breakdown: dailyBreakdown.rows
            };

        } catch (error) {
            console.error('Cost summary error:', error);
            return { error: error.message };
        }
    }

    /**
     * Get budget status
     */
    async getBudgetStatus() {
        try {
            const result = await db.query(`
                SELECT 
                    threshold_type,
                    threshold_amount,
                    current_amount,
                    (current_amount / threshold_amount * 100)::INTEGER as percentage_used,
                    alert_sent,
                    period_start,
                    period_end
                FROM budget_alerts
                WHERE period_end > NOW()
                ORDER BY threshold_type, period_start DESC
            `);

            return result.rows;

        } catch (error) {
            console.error('Budget status error:', error);
            return [];
        }
    }

    /**
     * Recommend cost optimizations
     */
    async recommendOptimizations() {
        const summary = await this.getCostSummary(30);
        const recommendations = [];

        // Check if using expensive models
        const expensiveModelUsage = summary.by_model?.find(m =>
            m.model.includes('gpt-4o') && !m.model.includes('mini')
        );

        if (expensiveModelUsage && expensiveModelUsage.request_count > 100) {
            recommendations.push({
                type: 'model_downgrade',
                message: `Consider using gpt-4o-mini for ${expensiveModelUsage.request_count} requests to save ~70% costs`,
                potential_savings: (parseFloat(expensiveModelUsage.total_cost) * 0.7).toFixed(2)
            });
        }

        // Check average tokens
        const avgTokens = summary.by_model?.reduce((sum, m) =>
            sum + parseInt(m.total_tokens), 0
        ) / summary.by_model?.length;

        if (avgTokens > 2000) {
            recommendations.push({
                type: 'prompt_optimization',
                message: 'Average token usage is high. Consider shortening prompts or responses.',
                current_avg_tokens: Math.round(avgTokens)
            });
        }

        return recommendations;
    }
}

// Export singleton instance
module.exports = new CostMonitoringService();
