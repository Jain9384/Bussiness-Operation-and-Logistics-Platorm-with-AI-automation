/**
 * Risk Engine (Standardized Central Logic)
 * 
 * Single source of truth for evaluating inventory risk status.
 */

/**
 * Evaluate inventory asset against its threshold
 * @param {Object} asset - Must contain quantity and critical_threshold
 * @returns {Object} { status: 'SAFE'|'RISK', severity: 'HIGH'|'CRITICAL'|null, priority: number }
 */
function evaluateRisk(asset) {
    // Cast and coalesce strictly to 0/1 to avoid undefined bugs
    const current_stock = parseInt(asset.current_stock, 10) || 0;
    const threshold = parseInt(asset.critical_threshold, 10) || 1;

    // Fast path: SAFE
    if (current_stock > threshold) {
        return { status: "SAFE", severity: null, priority: 0 };
    }

    const ratio = current_stock / threshold;
    let severity = "HIGH";

    // Fast path: CRITICAL
    if (current_stock === 0 || ratio <= 0.25) {
        severity = "CRITICAL";
    }

    // PRIORITY SCORE (Optional but powerful)
    // 1.0 = completely out of stock, 0.0 = exactly at threshold
    const priority = (threshold - current_stock) / threshold;

    return {
        status: "RISK",
        severity,
        priority
    };
}

module.exports = { evaluateRisk };
