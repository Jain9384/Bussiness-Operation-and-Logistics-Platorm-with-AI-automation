/**
 * Enterprise Safety Guardrails v2
 * Enforces strict RAG compliance, anti-hallucination, and data validation.
 */
class SafetyGuard {

    /**
     * Applies the strict enterprise hallucination rule.
     * If no data is found from RAG, forces the standard "Not available" response.
     */
    enforceCompliance(contextData, agentOutput) {
        if (!contextData) return "Data not available in the system.";

        // Check for empty data arrays
        if (contextData.data) {
            if (Array.isArray(contextData.data) && contextData.data.length === 0) {
                return "Data not available in the system.";
            }
            if (typeof contextData.data === 'object' && !Array.isArray(contextData.data)) {
                // Check if all values in the data object are empty
                const values = Object.values(contextData.data);
                const allEmpty = values.every(v =>
                    v === 0 || v === null || v === undefined ||
                    (Array.isArray(v) && v.length === 0)
                );
                if (allEmpty) return "Data not available in the system.";
            }
        }

        return agentOutput || "Data processed successfully.";
    }

    /**
     * Validates structural integrity of the AI response.
     * Ensures it's not just filler text and contains actionable content.
     */
    verifyStructuredFormat(agentOutput) {
        if (!agentOutput || agentOutput.length < 15) {
            return "⚠️ Response format error: The AI generated an insufficient response. Please try rephrasing your query.";
        }

        // Check for common hallucination patterns
        const hallucationPatterns = [
            /I don't have.*real-time/i,
            /As an AI.*I cannot/i,
            /I'm unable to access/i
        ];

        for (const pattern of hallucationPatterns) {
            if (pattern.test(agentOutput)) {
                return "Based on available data, I cannot provide a complete answer for this specific query. Please try a more specific question about inventory, orders, employees, or risks.";
            }
        }

        return agentOutput;
    }

    /**
     * Validates incoming data for anomalies (real-time threshold checks).
     */
    detectAnomalies(data, thresholds = {}) {
        const anomalies = [];

        if (data.current_stock !== undefined) {
            const reorderLevel = thresholds.reorder_level || 10;
            if (data.current_stock <= 0) {
                anomalies.push({ type: 'CRITICAL', message: `Stock depleted for ${data.product_name || 'item'}`, field: 'current_stock' });
            } else if (data.current_stock < reorderLevel) {
                anomalies.push({ type: 'WARNING', message: `Stock below reorder level: ${data.current_stock}/${reorderLevel}`, field: 'current_stock' });
            }
        }

        if (data.total_amount !== undefined && data.total_amount > (thresholds.max_order_value || 500000)) {
            anomalies.push({ type: 'WARNING', message: `Unusually large order: ₹${data.total_amount}`, field: 'total_amount' });
        }

        return anomalies;
    }
}

module.exports = new SafetyGuard();
