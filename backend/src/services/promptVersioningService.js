const db = require('../config/database');

/**
 * Prompt Versioning Service
 * 
 * Manages prompt versions, A/B testing, and safe rollback mechanisms.
 */
class PromptVersioningService {
    constructor() {
        this.cache = new Map();
    }

    /**
     * Create a new prompt version
     */
    async createVersion(promptData) {
        const {
            promptName,
            promptText,
            systemMessage,
            temperature = 0.7,
            maxTokens = 1000,
            modelName = 'gpt-4o-mini',
            createdBy,
            description,
            tags = []
        } = promptData;

        try {
            // Get next version number
            const versionResult = await db.query(`
                SELECT COALESCE(MAX(version), 0) + 1 as next_version
                FROM prompt_versions
                WHERE prompt_name = $1
            `, [promptName]);

            const nextVersion = versionResult.rows[0].next_version;

            const result = await db.query(`
                INSERT INTO prompt_versions 
                (prompt_name, version, prompt_text, system_message, temperature, max_tokens, 
                 model_name, created_by, description, tags)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                RETURNING *
            `, [
                promptName, nextVersion, promptText, systemMessage, temperature,
                maxTokens, modelName, createdBy, description, JSON.stringify(tags)
            ]);

            return { success: true, version: result.rows[0] };

        } catch (error) {
            console.error('Create version error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Activate a prompt version
     */
    async activateVersion(promptName, version, rolloutPercentage = 100) {
        try {
            // Deactivate current active versions
            await db.query(`
                UPDATE prompt_versions
                SET is_active = FALSE, deactivated_at = NOW()
                WHERE prompt_name = $1 AND is_active = TRUE
            `, [promptName]);

            // Activate new version
            const result = await db.query(`
                UPDATE prompt_versions
                SET is_active = TRUE, 
                    rollout_percentage = $3,
                    activated_at = NOW()
                WHERE prompt_name = $1 AND version = $2
                RETURNING *
            `, [promptName, version, rolloutPercentage]);

            if (result.rows.length === 0) {
                return { success: false, error: 'Version not found' };
            }

            // Clear cache
            this.cache.delete(promptName);

            console.log(`✓ Activated prompt ${promptName} v${version} (${rolloutPercentage}% rollout)`);

            return { success: true, version: result.rows[0] };

        } catch (error) {
            console.error('Activate version error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get active prompt version
     */
    async getActiveVersion(promptName) {
        // Check cache
        if (this.cache.has(promptName)) {
            return this.cache.get(promptName);
        }

        try {
            const result = await db.query(`
                SELECT *
                FROM prompt_versions
                WHERE prompt_name = $1 AND is_active = TRUE
                ORDER BY version DESC
                LIMIT 1
            `, [promptName]);

            if (result.rows.length === 0) {
                return null;
            }

            const version = result.rows[0];
            this.cache.set(promptName, version);

            return version;

        } catch (error) {
            console.error('Get active version error:', error);
            return null;
        }
    }

    /**
     * Start A/B experiment
     */
    async startExperiment(experimentName, baselineVersionId, testVersionId, trafficSplit = 50, createdBy) {
        try {
            const result = await db.query(`
                INSERT INTO prompt_experiments 
                (experiment_name, baseline_version_id, test_version_id, traffic_split, created_by)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING *
            `, [experimentName, baselineVersionId, testVersionId, trafficSplit, createdBy]);

            console.log(`✓ Started experiment: ${experimentName}`);

            return { success: true, experiment: result.rows[0] };

        } catch (error) {
            console.error('Start experiment error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Complete experiment and select winner
     */
    async completeExperiment(experimentId, winnerVersionId) {
        try {
            const result = await db.query(`
                UPDATE prompt_experiments
                SET status = 'completed',
                    winner_version_id = $2,
                    ended_at = NOW()
                WHERE id = $1
                RETURNING *
            `, [experimentId, winnerVersionId]);

            if (result.rows.length === 0) {
                return { success: false, error: 'Experiment not found' };
            }

            console.log(`✓ Completed experiment ${experimentId}, winner: version ${winnerVersionId}`);

            return { success: true, experiment: result.rows[0] };

        } catch (error) {
            console.error('Complete experiment error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * List all versions for a prompt
     */
    async listVersions(promptName) {
        try {
            const result = await db.query(`
                SELECT *
                FROM prompt_versions
                WHERE prompt_name = $1
                ORDER BY version DESC
            `, [promptName]);

            return result.rows;

        } catch (error) {
            console.error('List versions error:', error);
            return [];
        }
    }

    /**
     * Rollback to previous version
     */
    async rollback(promptName) {
        try {
            // Get current active version
            const current = await this.getActiveVersion(promptName);
            if (!current) {
                return { success: false, error: 'No active version found' };
            }

            // Get previous version
            const result = await db.query(`
                SELECT *
                FROM prompt_versions
                WHERE prompt_name = $1 AND version < $2
                ORDER BY version DESC
                LIMIT 1
            `, [promptName, current.version]);

            if (result.rows.length === 0) {
                return { success: false, error: 'No previous version available' };
            }

            const previousVersion = result.rows[0];

            // Activate previous version
            return await this.activateVersion(promptName, previousVersion.version, 100);

        } catch (error) {
            console.error('Rollback error:', error);
            return { success: false, error: error.message };
        }
    }
}

// Export singleton instance
module.exports = new PromptVersioningService();
