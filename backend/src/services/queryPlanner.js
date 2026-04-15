const pool = require('../config/dbPool');
const logger = require('../utils/logger');

/**
 * Enterprise AI Query Planner
 * Mapping natural language intents to secure, pre-validated SQL templates.
 */
class QueryPlanner {
    
    constructor() {
        /**
         * The 'Golden' SQL Registry
         * ONLY these queries are allowed for aggregate/numeric lookups.
         */
        // Initialize QUERY_MAP as an empty object first
        this.QUERY_MAP = {};

        // Inventory Summary (Master Dashboard)
        this.QUERY_MAP['inventory_summary'] = `
            SELECT 
                COUNT(*) AS total_products,
                COALESCE(SUM(current_stock), 0) AS total_units,
                COALESCE(SUM(current_stock * unit_price), 0) AS inventory_value,
                COUNT(*) FILTER (WHERE current_stock <= critical_threshold) AS low_stock
            FROM inventory_assets;
        `;

        // Stock Distribution (Optimal vs Low)
        this.QUERY_MAP['inventory_distribution'] = `
            SELECT 
                CASE 
                    WHEN current_stock > critical_threshold THEN 'Optimal'
                    WHEN current_stock <= critical_threshold AND current_stock > 0 THEN 'Low Stock'
                    ELSE 'Out of Stock'
                END AS status,
                COUNT(*) as count
            FROM inventory_assets
            GROUP BY status;
        `;

        // Movement Analysis (Last 6 Months)
        this.QUERY_MAP['inventory_movement'] = `
            SELECT 
                DATE_TRUNC('month', created_at) AS month,
                SUM(CASE WHEN type='IN' THEN quantity ELSE 0 END) AS stock_in,
                SUM(CASE WHEN type='OUT' THEN quantity ELSE 0 END) AS stock_out
            FROM inventory_movements
            WHERE created_at >= NOW() - INTERVAL '6 months'
            GROUP BY month
            ORDER BY month;
        `;

        // Risk Detection (Direct View)
        this.QUERY_MAP['inventory_risks_raw'] = `
            SELECT asset_name, sku, current_stock, critical_threshold as threshold,
            CASE 
                WHEN current_stock = 0 THEN 'High'
                WHEN current_stock < (critical_threshold * 0.5) THEN 'Medium'
                ELSE 'Low'
            END as risk_level
            FROM inventory_assets
            WHERE current_stock <= critical_threshold;
        `;

        // Asset Ledger (Single Product)
        this.QUERY_MAP['inventory_product'] = `
            SELECT 
                id, TRIM(asset_name) as asset_name, sku, current_stock, unit_price,
                critical_threshold, initial_payload, depot, unit
            FROM inventory_assets 
            WHERE TRIM(sku) = $1 
               OR TRIM(asset_name) ILIKE $2 
            LIMIT 5
        `;

        this.QUERY_MAP['asset_registry_list'] = `
            SELECT asset_name, current_stock as stock, unit_price as final_price, critical_threshold as threshold, sku 
            FROM inventory_assets 
            ORDER BY asset_name ASC 
            LIMIT 100
        `;
    }

    /**
     * Executes a planned query safely
     */
    async execute(intent, params = []) {
        const sql = this.QUERY_MAP[intent];
        
        if (!sql) {
            // throw new Error(`[Planner] Unauthorized or unmapped intent: ${intent}`);
            return null; // Fallback to general RAG collection if no specific planner is found
        }

        try {
            const result = await pool.query(sql, params);
            return {
                sql_executed: sql,
                data: result.rows,
                count: result.rowCount
            };
        } catch (error) {
            logger.error(`[Planner] Execution error for ${intent}:`, error.message);
            return null;
        }
    }

    /**
     * Detects if an intent has a specialized SQL planner
     */
    hasPlanner(intent) {
        return !!this.QUERY_MAP[intent];
    }
}

module.exports = new QueryPlanner();
