/**
 * Create Sales Prediction Table
 * Simple migration to create sales_predictions table
 */

const { sequelize } = require('../src/models');

async function createPredictionTable() {
    try {
        console.log('\n=== Creating Sales Prediction Table ===\n');

        // Drop table if exists (for clean migration)
        await sequelize.query(`DROP TABLE IF EXISTS sales_predictions CASCADE;`);
        console.log('   ✅ Dropped existing table (if any)');

        // Create table
        await sequelize.query(`
            CREATE TABLE sales_predictions (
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
            CREATE INDEX idx_prediction_type_date ON sales_predictions(prediction_type, target_date);
            CREATE INDEX idx_product_date ON sales_predictions(product_id, target_date);
            CREATE INDEX idx_confidence ON sales_predictions(confidence_score);
            CREATE INDEX idx_target_date ON sales_predictions(target_date);
        `);
        console.log('   ✅ Indexes created');

        console.log('\n✅ Sales prediction table created successfully!\n');
        await sequelize.close();
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error(error);
        await sequelize.close();
        process.exit(1);
    }
}

createPredictionTable();
