const express = require('express');
const router = express.Router();
const advancedAIController = require('../controllers/advancedAIController');
const { authenticate, requireAdmin } = require('../middleware/auth');

// ─── AI Chat History (Spec §8) ─────────────────────────────────────────────
// GET /api/ai/history - flat list of all chat history ordered by created_at DESC
// 🔥 NEVER return 500 to UI — always return [] on error
router.get('/history', authenticate, async (req, res) => {
    try {
        const { models } = require('../config/database');
        const ChatHistory = models.ChatHistory;

        if (!ChatHistory) {
            console.warn('[AI History] ChatHistory model not available yet');
            return res.json([]);
        }

        const userId = req.user?.id || req.user?.uid;
        const whereClause = userId ? { user_id: userId } : {};

        const data = await ChatHistory.findAll({
            where: whereClause,
            order: [['created_at', 'DESC']],
            limit: 100
        });

        res.json(data || []);
    } catch (err) {
        console.error('[AI History] Error (non-fatal):', err.message);
        // ✅ NEVER crash UI — return empty array
        res.json([]);
    }
});

// Agentic Workflow Routes
router.post('/workflow/execute', authenticate, advancedAIController.executeWorkflow);

// RAG Pipeline Routes (RECOMMENDED - Uses live PostgreSQL data)
router.post('/rag/query', advancedAIController.ragQuery);

// Hybrid Search Routes
router.post('/search/hybrid', authenticate, advancedAIController.hybridSearch);

// Evaluation & Monitoring Routes
router.get('/evaluation/performance', authenticate, requireAdmin, advancedAIController.getPerformanceMetrics);
router.get('/evaluation/report', authenticate, requireAdmin, advancedAIController.generateEvaluationReport);

// Cost Monitoring Routes
router.get('/cost/summary', authenticate, requireAdmin, advancedAIController.getCostSummary);
router.get('/cost/budget', authenticate, requireAdmin, advancedAIController.getBudgetStatus);
router.get('/cost/optimizations', authenticate, requireAdmin, advancedAIController.getCostOptimizations);

// Prompt Versioning Routes
router.post('/prompts/version', authenticate, requireAdmin, advancedAIController.createPromptVersion);
router.post('/prompts/activate', authenticate, requireAdmin, advancedAIController.activatePromptVersion);
router.get('/prompts/:promptName/versions', authenticate, requireAdmin, advancedAIController.listPromptVersions);
router.post('/prompts/:promptName/rollback', authenticate, requireAdmin, advancedAIController.rollbackPrompt);

// Review Queue Routes
router.get('/review/pending', authenticate, requireAdmin, advancedAIController.getPendingReviews);
router.post('/review/submit', authenticate, requireAdmin, advancedAIController.submitReview);
router.get('/review/stats', authenticate, requireAdmin, advancedAIController.getReviewStats);

// Auto-Optimization Routes
router.post('/optimization/start', authenticate, requireAdmin, advancedAIController.startAutoOptimization);
router.post('/optimization/stop', authenticate, requireAdmin, advancedAIController.stopAutoOptimization);
router.get('/optimization/history', authenticate, requireAdmin, advancedAIController.getOptimizationHistory);

// Knowledge Graph Routes
router.post('/knowledge-graph/query', authenticate, advancedAIController.queryKnowledgeGraph);
router.post('/knowledge-graph/build', authenticate, requireAdmin, advancedAIController.buildKnowledgeGraph);
router.post('/knowledge-graph/analyze-impact', authenticate, advancedAIController.analyzeImpact);

// Embedding Synchronization Routes (Admin Only)
router.post('/embedding-sync/start', authenticate, requireAdmin, advancedAIController.startEmbeddingSync);
router.post('/embedding-sync/stop', authenticate, requireAdmin, advancedAIController.stopEmbeddingSync);
router.get('/embedding-sync/stats', authenticate, requireAdmin, advancedAIController.getEmbeddingSyncStats);

module.exports = router;
