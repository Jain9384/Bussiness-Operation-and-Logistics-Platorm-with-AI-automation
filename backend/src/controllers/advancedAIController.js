const agenticOrchestrator = require('../services/agenticOrchestrator');
const hybridSearchService = require('../services/hybridSearchService');
const evaluationService = require('../services/evaluationService');
const costMonitoringService = require('../services/costMonitoringService');
const promptVersioningService = require('../services/promptVersioningService');
const reviewQueueService = require('../services/reviewQueueService');
const autoOptimizationService = require('../services/autoOptimizationService');
const knowledgeGraphService = require('../services/knowledgeGraphService');
const ragPipeline = require('../services/ragPipeline');
const ragDataAccess = require('../services/ragDataAccess');
const embeddingSync = require('../services/embeddingSync');
const auditLogger = require('../services/auditLogger');

/**
 * Advanced AI Assistant Controller
 * 
 * Handles requests for the agentic AI assistant system.
 */

/**
 * Execute agentic workflow
 */
exports.executeWorkflow = async (req, res) => {
    try {
        const { query, context } = req.body;

        if (!query) {
            return res.status(400).json({ error: 'Query is required' });
        }

        const userId = req.user?.id;
        const sessionId = context?.sessionId;

        const result = await agenticOrchestrator.execute(query, {
            userId,
            sessionId,
            ...context
        });

        auditLogger.logAIQuery(query, req.user?.user_id, {
            type: 'agentic_workflow', session_id: sessionId, ip_address: req.ip
        });
        res.json(result);

    } catch (error) {
        console.error('Execute workflow error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Perform hybrid search
 */
exports.hybridSearch = async (req, res) => {
    try {
        const { query, tables, topK } = req.body;

        if (!query) {
            return res.status(400).json({ error: 'Query is required' });
        }

        const result = await hybridSearchService.search(query, {
            tables: tables || ['orders', 'inventory', 'audit_logs'],
            topK: topK || 10
        });

        res.json(result);

    } catch (error) {
        console.error('Hybrid search error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Get performance metrics
 */
exports.getPerformanceMetrics = async (req, res) => {
    try {
        const { days } = req.query;
        const summary = await evaluationService.getPerformanceSummary(parseInt(days) || 7);

        res.json(summary);

    } catch (error) {
        console.error('Get performance metrics error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Generate evaluation report
 */
exports.generateEvaluationReport = async (req, res) => {
    try {
        const { days } = req.query;
        const report = await evaluationService.generateReport(parseInt(days) || 30);

        res.json(report);

    } catch (error) {
        console.error('Generate evaluation report error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Get cost summary
 */
exports.getCostSummary = async (req, res) => {
    try {
        const { days } = req.query;
        const summary = await costMonitoringService.getCostSummary(parseInt(days) || 30);

        res.json(summary);

    } catch (error) {
        console.error('Get cost summary error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Get budget status
 */
exports.getBudgetStatus = async (req, res) => {
    try {
        const status = await costMonitoringService.getBudgetStatus();
        res.json(status);

    } catch (error) {
        console.error('Get budget status error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Get cost optimization recommendations
 */
exports.getCostOptimizations = async (req, res) => {
    try {
        const recommendations = await costMonitoringService.recommendOptimizations();
        res.json(recommendations);

    } catch (error) {
        console.error('Get cost optimizations error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Create prompt version
 */
exports.createPromptVersion = async (req, res) => {
    try {
        const promptData = req.body;
        promptData.createdBy = req.user?.id;

        const result = await promptVersioningService.createVersion(promptData);
        res.json(result);

    } catch (error) {
        console.error('Create prompt version error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Activate prompt version
 */
exports.activatePromptVersion = async (req, res) => {
    try {
        const { promptName, version, rolloutPercentage } = req.body;

        const result = await promptVersioningService.activateVersion(
            promptName,
            parseInt(version),
            parseInt(rolloutPercentage) || 100
        );

        res.json(result);

    } catch (error) {
        console.error('Activate prompt version error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * List prompt versions
 */
exports.listPromptVersions = async (req, res) => {
    try {
        const { promptName } = req.params;
        const versions = await promptVersioningService.listVersions(promptName);

        res.json(versions);

    } catch (error) {
        console.error('List prompt versions error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Rollback prompt
 */
exports.rollbackPrompt = async (req, res) => {
    try {
        const { promptName } = req.params;
        const result = await promptVersioningService.rollback(promptName);

        res.json(result);

    } catch (error) {
        console.error('Rollback prompt error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Get pending reviews
 */
exports.getPendingReviews = async (req, res) => {
    try {
        const { limit } = req.query;
        const reviews = await reviewQueueService.getPendingReviews(parseInt(limit) || 50);

        res.json(reviews);

    } catch (error) {
        console.error('Get pending reviews error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Submit review
 */
exports.submitReview = async (req, res) => {
    try {
        const { queueId, action, feedback, correctedResponse } = req.body;
        const reviewerId = req.user?.id;

        if (!queueId || !action) {
            return res.status(400).json({ error: 'queueId and action are required' });
        }

        const result = await reviewQueueService.submitReview(
            queueId,
            reviewerId,
            action,
            feedback,
            correctedResponse
        );

        res.json(result);

    } catch (error) {
        console.error('Submit review error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Get review statistics
 */
exports.getReviewStats = async (req, res) => {
    try {
        const { days } = req.query;
        const stats = await reviewQueueService.getReviewStats(parseInt(days) || 30);

        res.json(stats);

    } catch (error) {
        console.error('Get review stats error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Start auto-optimization monitoring
 */
exports.startAutoOptimization = async (req, res) => {
    try {
        const { intervalMinutes } = req.body;
        const result = await autoOptimizationService.startMonitoring(
            parseInt(intervalMinutes) || 60
        );

        res.json(result);

    } catch (error) {
        console.error('Start auto-optimization error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Stop auto-optimization monitoring
 */
exports.stopAutoOptimization = async (req, res) => {
    try {
        const result = await autoOptimizationService.stopMonitoring();
        res.json(result);

    } catch (error) {
        console.error('Stop auto-optimization error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Get optimization history
 */
exports.getOptimizationHistory = async (req, res) => {
    try {
        const { days } = req.query;
        const history = await autoOptimizationService.getOptimizationHistory(parseInt(days) || 30);

        res.json(history);

    } catch (error) {
        console.error('Get optimization history error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Query knowledge graph
 */
exports.queryKnowledgeGraph = async (req, res) => {
    try {
        const { cypherQuery } = req.body;

        if (!cypherQuery) {
            return res.status(400).json({ error: 'cypherQuery is required' });
        }

        const result = await knowledgeGraphService.query(cypherQuery);
        res.json(result);

    } catch (error) {
        console.error('Query knowledge graph error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Build knowledge graph
 */
exports.buildKnowledgeGraph = async (req, res) => {
    try {
        const result = await knowledgeGraphService.buildFromDatabase();
        res.json(result);

    } catch (error) {
        console.error('Build knowledge graph error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Analyze supply chain impact
 */
exports.analyzeImpact = async (req, res) => {
    try {
        const { nodeLabel, nodeProps, maxDepth } = req.body;

        if (!nodeLabel || !nodeProps) {
            return res.status(400).json({ error: 'nodeLabel and nodeProps are required' });
        }

        const result = await knowledgeGraphService.analyzeImpact(
            nodeLabel,
            nodeProps,
            parseInt(maxDepth) || 3
        );

        res.json(result);

    } catch (error) {
        console.error('Analyze impact error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Execute RAG Pipeline Query (RECOMMENDED FOR LIVE DATA)
 */
exports.ragQuery = async (req, res) => {
    try {
        const { query, includeHistory } = req.body;

        if (!query) {
            return res.status(400).json({ error: 'Query is required' });
        }

        const userId = req.user?.id;
        const sessionId = req.sessionID;

        const result = await ragPipeline.execute(query, {
            userId,
            sessionId,
            includeHistory: includeHistory === true
        });

        auditLogger.logAIQuery(query, req.user?.user_id, {
            type: 'rag_query', session_id: sessionId, ip_address: req.ip
        });
        res.json(result);

    } catch (error) {
        console.error('RAG query error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Start embedding synchronization
 */
exports.startEmbeddingSync = async (req, res) => {
    try {
        const { intervalSeconds } = req.body;
        embeddingSync.startProcessing(parseInt(intervalSeconds) || 30);

        res.json({
            success: true,
            message: 'Embedding sync started',
            interval: intervalSeconds || 30
        });

    } catch (error) {
        console.error('Start embedding sync error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Stop embedding synchronization
 */
exports.stopEmbeddingSync = async (req, res) => {
    try {
        embeddingSync.stopProcessing();

        res.json({
            success: true,
            message: 'Embedding sync stopped'
        });

    } catch (error) {
        console.error('Stop embedding sync error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Get embedding sync statistics
 */
exports.getEmbeddingSyncStats = async (req, res) => {
    try {
        const stats = await embeddingSync.getStats();

        res.json({
            success: true,
            stats
        });

    } catch (error) {
        console.error('Get embedding sync stats error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

