/**
 * Add Sales Prediction Table
 * Creates sales_predictions table for ML forecasting
 */

const { sequelize } = require('../src/models');

async function addPredictionTable() {
    try {
        console.log('\n=== Adding Sales Prediction Table ===\n');

        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS sales_predictions (
                prediction_id SERIAL PRIMARY KEY,
                prediction_type VARCHAR(50) NOT NULL CHECK (prediction_type IN ('sales_volume', 'product_demand', 'reorder_recommendation')),
                target_date DATE NOT NULL,
                product_id INTEGER REFERENCES inventory(inventory_id),
                predicted_quantity DECIMAL(10,2) NOT NULL,
                confidence_score DECIMAL(5,2) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 100),
                prediction_method VARCHAR(50) NOT NULL,
                data_window_days INTEGER NOT NULL DEFAULT 30,
                actual_quantity DECIMAL(10,2),
                accuracy_score DECIMAL(5,2),
                is_advisory BOOLEAN DEFAULT TRUE,
                metadata JSONB,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(prediction_type, target_date, product_id)
            );
        `);
        console.log('   ✅ sales_predictions table created');

        // Create indexes
        await sequelize.query(`
            CREATE INDEX IF NOT EXISTS idx_prediction_type_date ON sales_predictions(prediction_type, target_date);
            CREATE INDEX IF NOT EXISTS idx_product_date ON sales_predictions(product_id, target_date);
            CREATE INDEX IF NOT EXISTS idx_confidence ON sales_predictions(confidence_score);
            CREATE INDEX IF NOT EXISTS idx_target_date ON sales_predictions(target_date);
        `);
        console.log('   ✅ Indexes created');

        console.log('\n✅ Sales prediction table added successfully!\n');
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        process.exit(1);
    }
}

addPredictionTable();
