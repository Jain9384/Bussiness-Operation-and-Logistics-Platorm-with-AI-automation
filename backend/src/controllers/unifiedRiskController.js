/**
 * Unified Risk Controller
 * Handles HTTP requests for the AGI Risk Dashboard
 */
const UnifiedRiskService = require('../services/unifiedRiskService');

exports.getDashboardStats = async (req, res) => {
    try {
        const stats = await UnifiedRiskService.getDashboardStats();
        res.json({ success: true, data: stats });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getRiskTimeline = async (req, res) => {
    try {
        const hours = parseInt(req.query.hours) || 24;
        const timeline = await UnifiedRiskService.getRiskTimeline(hours);
        res.json({ success: true, data: timeline });
    } catch (error) {
        console.error('Error fetching risk timeline:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.listRisks = async (req, res) => {
    try {
        const filters = {
            category: req.query.category && req.query.category !== 'all' ? req.query.category : undefined,
            severity: req.query.severity,
            status: req.query.status,
            source_module: req.query.source_module,
            min_score: req.query.min_score ? parseFloat(req.query.min_score) : undefined,
            max_score: req.query.max_score ? parseFloat(req.query.max_score) : undefined,
            predictive_only: req.query.predictive_only === 'true',
            search: req.query.search,
            sort_by: req.query.sort_by || 'risk_score',
            page: parseInt(req.query.page) || 1,
            page_size: parseInt(req.query.page_size) || 100 // default higher for dashboard view
        };

        const risks = await UnifiedRiskService.getRisks(filters);
        res.json({ success: true, ...risks });
    } catch (error) {
        console.error('Error listing risks:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getRiskPredictions = async (req, res) => {
    try {
        const horizonHours = parseInt(req.query.horizon_hours) || 24;
        const predictions = await UnifiedRiskService.runPredictors(horizonHours);
        res.json({ success: true, data: predictions });
    } catch (error) {
        console.error('Error fetching predictions:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.applyMitigation = async (req, res) => {
    try {
        const { risk_id } = req.params;
        const mitigationData = req.body;
        // Assume user_id = 1 for mock admin context if req.user is absent
        const userId = req.user ? req.user.user_id : 1;

        const mitigation = await UnifiedRiskService.applyMitigation(risk_id, mitigationData, userId);
        res.json({ success: true, data: mitigation });
    } catch (error) {
        console.error('Error applying mitigation:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.triggerCollection = async (req, res) => {
    try {
        const createdRisks = await UnifiedRiskService.runCollectors();
        res.json({ success: true, collected: createdRisks.length, data: createdRisks });
    } catch (error) {
        console.error('Error triggering collection:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};
