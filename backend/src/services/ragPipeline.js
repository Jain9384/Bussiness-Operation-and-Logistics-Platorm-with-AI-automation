const axios = require('axios');
const ragDataAccess = require('./ragDataAccess');
const enterpriseCopilot = require('./enterpriseCopilot');
const aiLogger = require('../utils/aiLogger');

/**
 * Enterprise Intelligence Agent (Orchestration Pipeline)
 * 
 * Features:
 * - Priority-based intent routing
 * - Gemini AI generation with automatic retry (respects retryDelay)
 * - Heuristic fallback engine when Gemini is unavailable (rate-limited/offline)
 * - Strict 4-part response: ANSWER → INSIGHT → ACTION → CONFIDENCE
 */
class RAGPipeline {
    constructor() {
        this.geminiKey = process.env.GEMINI_API_KEY;
        this.geminiModel = 'gemini-2.0-flash';
        this.geminiAvailable = true;
        this.geminiCooldownUntil = 0; // timestamp until which Gemini is in cooldown
    }

    /**
     * Call Google Gemini API with rate-limit awareness
     */
    async callGemini(prompt) {
        if (!this.geminiKey) throw new Error('GEMINI_API_KEY missing');

        // Honor the cooldown window set by a prior 429
        if (Date.now() < this.geminiCooldownUntil) {
            throw new Error('GEMINI_RATE_LIMITED');
        }

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.geminiModel}:generateContent?key=${this.geminiKey}`;
        try {
            const response = await axios.post(url, {
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { temperature: 0.2, maxOutputTokens: 1000 }
            }, { timeout: 15000 });

            this.geminiAvailable = true;
            return { text: response.data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response.' };
        } catch (e) {
            if (e.response?.status === 429) {
                // Extract retryDelay from Google's error response
                const retryInfo = e.response?.data?.error?.details?.find(d => d.retryDelay);
                const delaySec = retryInfo ? parseInt(retryInfo.retryDelay) : 60;
                this.geminiCooldownUntil = Date.now() + (delaySec * 1000);
                this.geminiAvailable = false;
                throw new Error('GEMINI_RATE_LIMITED');
            }
            throw e;
        }
    }

    /**
     * Heuristic Fallback Engine — generates structured insights from raw data
     * Used when Gemini is rate-limited or unavailable.
     */
    generateHeuristicResponse(query, retrieval, intent) {
        const data = retrieval.data;
        const confidence = retrieval.confidence;

        let answer, insight, action;

        switch (intent.type) {
            case 'orders': {
                const count = Array.isArray(data) ? data.length : (data?.total || 0);
                if (query.toLowerCase().includes('delay')) {
                    answer = count > 0
                        ? `${count} order(s) are currently delayed past their expected delivery date.`
                        : 'No orders are currently showing active delays.';
                    insight = count > 0
                        ? 'Delays detected based on expected_delivery vs current date comparison.'
                        : 'All active orders are within expected delivery windows.';
                    action = count > 0
                        ? 'Escalate delayed orders to logistics team for immediate rerouting.'
                        : 'Continue standard monitoring cadence.';
                } else if (query.toLowerCase().includes('predict') || query.toLowerCase().includes('forecast')) {
                    const forecast = data?.forecast || 0;
                    answer = `Sales forecast for next 30 days: ₹${forecast.toLocaleString()} (based on 30-day historical average × 1.1 growth factor).`;
                    insight = 'Forecast derived from order history using linear projection. ML model data is limited.';
                    action = 'Use this estimate for procurement planning. Validate against actual sales weekly.';
                } else {
                    answer = `Operational metrics retrieved. Total orders in system: ${count}.`;
                    insight = 'System is processing orders normally.';
                    action = 'Review pending orders for any requiring priority handling.';
                }
                break;
            }

            case 'inventory': {
                const items = Array.isArray(data) ? data : [];
                const lowStock = items.filter(i => i.current_stock <= i.critical_threshold);
                answer = items.length > 0
                    ? `${items.length} inventory item(s) found. ${lowStock.length} item(s) are below critical threshold.`
                    : 'No inventory items found matching the query.';
                insight = lowStock.length > 0
                    ? `Items at risk: ${lowStock.map(i => i.asset_name || i.sku).join(', ')}.`
                    : 'All tracked inventory items are within safe stock levels.';
                action = lowStock.length > 0
                    ? 'Issue purchase orders immediately for below-threshold items to prevent operational disruption.'
                    : 'Maintain current reorder thresholds and review weekly.';
                break;
            }

            case 'suppliers': {
                const records = Array.isArray(data) ? data : [];
                const avgReliability = records.length > 0
                    ? Math.round(records.reduce((s, r) => s + parseFloat(r.reliability_score || 0), 0) / records.length * 100)
                    : (data?.global_on_time_rate || 'N/A');
                answer = records.length > 0
                    ? `${records.length} supplier(s) tracked. Average reliability score: ${avgReliability}%.`
                    : `Supplier on-time delivery estimated at ${data?.global_on_time_rate || 'N/A'} based on order history.`;
                insight = 'Supplier performance scores are based on on-time delivery and quality ratings.';
                action = 'Review suppliers with reliability below 80% and initiate performance improvement discussions.';
                break;
            }

            case 'risks': {
                const risks = Array.isArray(data) ? data : [];
                const highRisk = risks.filter(r => (r.overall_score || 0) > 0.7 || r.status === 'ACTIVE');
                answer = risks.length > 0
                    ? `${risks.length} active risk(s) detected. ${highRisk.length} are high-priority (score > 0.7).`
                    : 'No active high-risk alerts found in the system.';
                insight = highRisk.length > 0
                    ? 'High risk events may impact order fulfillment and inventory stability.'
                    : 'Risk levels are within acceptable operational thresholds.';
                action = highRisk.length > 0
                    ? 'Escalate high-priority risks to operations manager. Initiate contingency protocols.'
                    : 'Continue standard risk monitoring. No immediate action required.';
                break;
            }

            default: {
                const count = Array.isArray(data) ? data.length : 0;
                answer = count > 0
                    ? `Found ${count} matching record(s) for your query.`
                    : 'No specific data found for this query. Showing system status.';
                insight = 'Query processed using direct database retrieval without AI augmentation.';
                action = 'Refine your query with specific keywords (inventory, orders, suppliers, risks) for deeper insights.';
            }
        }

        return [
            `ANSWER: ${answer}`,
            `INSIGHT: ${insight}`,
            `ACTION: ${action}`,
            `CONFIDENCE: ${confidence} ${confidence === 'ESTIMATED' ? '(AI unavailable — data-driven heuristic)' : '(live database)'}`
        ].join('\n\n');
    }

    /**
     * Enterprise RAG Execution (Now Aliased to EnterpriseCopilot for Unified Flow)
     */
    async execute(query, options = {}) {
        const startTime = Date.now();
        try {
            console.log('[RAGPipeline] Redirecting to Enterprise Intelligence Engine (V4.1 STRICT)...');
            const result = await enterpriseCopilot.processQuery(query, options);
            const latency = Date.now() - startTime;

            // Handle both string and structured responses
            const responseText = typeof result === 'string' ? result : (result.response || JSON.stringify(result));

            return {
                success: true,
                response: responseText,
                metadata: {
                    latency,
                    ai_mode: 'ENTERPRISE_INTELLIGENCE_ENGINE',
                    engine_version: 'V4.1_STRICT'
                }
            };
        } catch (error) {
            aiLogger.error('RAG Pipeline Error:', error.message);
            return {
                success: false,
                response: 'The intelligence engine encountered an unexpected error. Please try again.',
                error: error.message
            };
        }
    }

    /**
     * Priority Intent Router
     */
    parseIntent(query) {
        const map = [
            { type: 'inventory', patterns: [/inventory|stock|cement|sku|available|item/i], modules: ['inventory_assets'] },
            { type: 'orders', patterns: [/order|shipment|delivery|status|delay|forecast|predict|sales/i], modules: ['orders'] },
            { type: 'risks', patterns: [/risk|anomaly|alert|threat/i], modules: ['risks', 'order_risks'] },
            { type: 'logistics', patterns: [/fleet|vehicle|transport|location|route/i], modules: ['logistics_data'] },
            { type: 'suppliers', patterns: [/supplier|vendor|on.?time|performance/i], modules: ['suppliers'] },
            { type: 'employees', patterns: [/employee|staff|hr|task|attendance/i], modules: ['employees'] }
        ];

        const match = map.find(m => m.patterns.some(p => p.test(query)));
        return match || { type: 'general', modules: ['all'] };
    }

    /**
     * Priority Retrieval Logic
     */
    async retrieve(query, intent) {
        let retrievalResult;
        const lower = query.toLowerCase();

        switch (intent.type) {
            case 'inventory':
                retrievalResult = await ragDataAccess.getInventoryStatus({ lowStockOnly: lower.includes('low') });
                break;
            case 'orders':
                if (lower.includes('delay')) {
                    retrievalResult = await ragDataAccess.detectDelays();
                } else if (lower.includes('predict') || lower.includes('forecast') || lower.includes('sales')) {
                    retrievalResult = await ragDataAccess.predictSales();
                } else {
                    retrievalResult = await ragDataAccess.getOperationalMetrics();
                }
                break;
            case 'risks':
                retrievalResult = await ragDataAccess.getUnifiedRisk();
                break;
            case 'suppliers':
                retrievalResult = await ragDataAccess.getSupplierPerformance();
                break;
            case 'employees':
                retrievalResult = await ragDataAccess.getEmployeePerformance();
                break;
            default:
                retrievalResult = await ragDataAccess.globalSearch(query);
        }

        return {
            data: retrievalResult.data,
            confidence: retrievalResult.confidence || 'ESTIMATED'
        };
    }
}

module.exports = new RAGPipeline();
