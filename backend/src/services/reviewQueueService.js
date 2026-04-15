const db = require('../config/database');

/**
 * Review Queue Service
 * 
 * Manages human-in-the-loop review workflow for flagged AI responses.
 */
class ReviewQueueService {
    constructor() {
        this.confidenceThreshold = 0.7; // Flag responses below this
        this.autoFlagPatterns = [
            /i don't know/i,
            /i'm not sure/i,
            /cannot determine/i,
            /insufficient data/i
        ];
    }

    /**
     * Flag an interaction for review
     */
    async flagForReview(interactionId, reason, priority = 0) {
        try {
            // Get interaction details
            const interaction = await db.query(`
                SELECT * FROM ai_interactions WHERE id = $1
            `, [interactionId]);

            if (interaction.rows.length === 0) {
                return { success: false, error: 'Interaction not found' };
            }

            const { confidence } = interaction.rows[0];

            const result = await db.query(`
                INSERT INTO review_queue 
                (interaction_id, confidence, flagged_reason, priority)
                VALUES ($1, $2, $3, $4)
                RETURNING *
            `, [interactionId, confidence, reason, priority]);

            console.log(`🚩 Flagged interaction ${interactionId} for review: ${reason}`);

            return { success: true, queueItem: result.rows[0] };

        } catch (error) {
            console.error('Flag for review error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Auto-flag low confidence or problematic responses
     */
    async autoFlag(interactionId, response, confidence) {
        const reasons = [];

        // Check confidence threshold
        if (confidence < this.confidenceThreshold) {
            reasons.push(`Low confidence: ${(confidence * 100).toFixed(1)}%`);
        }

        // Check for uncertainty patterns
        const hasUncertainty = this.autoFlagPatterns.some(pattern =>
            pattern.test(response)
        );

        if (hasUncertainty) {
            reasons.push('Contains uncertainty markers');
        }

        // Check response length (too short might be problematic)
        if (response.length < 20) {
            reasons.push('Response too short');
        }

        if (reasons.length > 0) {
            const priority = confidence < 0.5 ? 2 : (confidence < 0.7 ? 1 : 0);
            return await this.flagForReview(
                interactionId,
                reasons.join('; '),
                priority
            );
        }

        return { success: true, flagged: false };
    }

    /**
     * Get pending review items
     */
    async getPendingReviews(limit = 50) {
        try {
            const result = await db.query(`
                SELECT 
                    rq.*,
                    i.query,
                    i.response,
                    i.context_retrieved,
                    i.tools_used,
                    i.created_at as interaction_created_at
                FROM review_queue rq
                JOIN ai_interactions i ON rq.interaction_id = i.id
                WHERE rq.status = 'pending'
                ORDER BY rq.priority DESC, rq.created_at ASC
                LIMIT $1
            `, [limit]);

            return result.rows;

        } catch (error) {
            console.error('Get pending reviews error:', error);
            return [];
        }
    }

    /**
     * Review and approve/reject/modify response
     */
    async submitReview(queueId, reviewerId, action, feedback, correctedResponse = null) {
        try {
            const validActions = ['approved', 'rejected', 'modified'];
            if (!validActions.includes(action)) {
                return { success: false, error: 'Invalid action' };
            }

            const result = await db.query(`
                UPDATE review_queue
                SET status = $1,
                    reviewer_id = $2,
                    reviewed_at = NOW(),
                    admin_feedback = $3,
                    corrected_response = $4,
                    updated_at = NOW()
                WHERE id = $5
                RETURNING *
            `, [action, reviewerId, feedback, correctedResponse, queueId]);

            if (result.rows.length === 0) {
                return { success: false, error: 'Queue item not found' };
            }

            // Log feedback for continuous improvement
            const queueItem = result.rows[0];
            await this.logFeedback(queueItem.interaction_id, reviewerId, action, feedback, correctedResponse);

            console.log(`✓ Review completed for queue item ${queueId}: ${action}`);

            return { success: true, review: result.rows[0] };

        } catch (error) {
            console.error('Submit review error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Log feedback to ai_feedback table
     */
    async logFeedback(interactionId, reviewerId, action, comment, correctedResponse) {
        try {
            const ratingMap = {
                'approved': 5,
                'modified': 3,
                'rejected': 1
            };

            await db.query(`
                INSERT INTO ai_feedback 
                (interaction_id, rating, feedback_type, comment, corrected_response, reviewer_id)
                VALUES ($1, $2, 'admin_review', $3, $4, $5)
            `, [interactionId, ratingMap[action], comment, correctedResponse, reviewerId]);

        } catch (error) {
            console.error('Log feedback error:', error);
        }
    }

    /**
     * Get review statistics
     */
    async getReviewStats(days = 30) {
        const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

        try {
            const result = await db.query(`
                SELECT 
                    status,
                    priority,
                    COUNT(*) as count,
                    AVG(EXTRACT(EPOCH FROM (reviewed_at - created_at))/3600) as avg_review_time_hours
                FROM review_queue
                WHERE created_at >= $1
                GROUP BY status, priority
                ORDER BY priority DESC, status
            `, [startDate]);

            const totalPending = await db.query(`
                SELECT COUNT(*) as pending_count
                FROM review_queue
                WHERE status = 'pending'
            `);

            return {
                period: `Last ${days} days`,
                breakdown: result.rows,
                pending_count: parseInt(totalPending.rows[0].pending_count)
            };

        } catch (error) {
            console.error('Get review stats error:', error);
            return { error: error.message };
        }
    }

    /**
     * Bulk approve low-priority items
     */
    async bulkApprove(reviewerId, maxPriority = 0, limit = 10) {
        try {
            const result = await db.query(`
                UPDATE review_queue
                SET status = 'approved',
                    reviewer_id = $1,
                    reviewed_at = NOW(),
                    admin_feedback = 'Bulk approved',
                    updated_at = NOW()
                WHERE id IN (
                    SELECT id
                    FROM review_queue
                    WHERE status = 'pending' AND priority <= $2
                    ORDER BY created_at ASC
                    LIMIT $3
                )
                RETURNING id
            `, [reviewerId, maxPriority, limit]);

            return {
                success: true,
                approved_count: result.rows.length
            };

        } catch (error) {
            console.error('Bulk approve error:', error);
            return { success: false, error: error.message };
        }
    }
}

// Export singleton instance
module.exports = new ReviewQueueService();
