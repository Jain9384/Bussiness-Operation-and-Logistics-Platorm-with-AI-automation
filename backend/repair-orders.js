require('dotenv').config();
const { sequelize } = require('./src/config/database');

async function repairOrders() {
    try {
        console.log('Repairing orders table schema...');

        const columnsToAdd = [
            { name: 'assigned_employee_id', type: 'INTEGER' },
            { name: 'order_date', type: 'TIMESTAMP WITH TIME ZONE DEFAULT NOW()' },
            { name: 'required_date', type: 'TIMESTAMP WITH TIME ZONE' },
            { name: 'shipped_date', type: 'TIMESTAMP WITH TIME ZONE' },
            { name: 'delivered_date', type: 'TIMESTAMP WITH TIME ZONE' },
            { name: 'subtotal', type: 'DECIMAL(12, 2) DEFAULT 0' },
            { name: 'tax_amount', type: 'DECIMAL(12, 2) DEFAULT 0' },
            { name: 'shipping_cost', type: 'DECIMAL(10, 2) DEFAULT 0' },
            { name: 'discount_amount', type: 'DECIMAL(12, 2) DEFAULT 0' },
            { name: 'currency', type: "VARCHAR(3) DEFAULT 'USD'" },
            { name: 'order_type', type: "VARCHAR(30) DEFAULT 'standard'" },
            { name: 'shipping_method', type: 'VARCHAR(50)' },
            { name: 'tracking_number', type: 'VARCHAR(100)' },
            { name: 'carrier', type: 'VARCHAR(50)' },
            { name: 'ai_risk_score', type: 'DECIMAL(3, 2)' },
            { name: 'ai_fraud_probability', type: 'DECIMAL(3, 2)' },
            { name: 'ai_recommended_action', type: 'VARCHAR(50)' },
            { name: 'ai_confidence', type: 'DECIMAL(3, 2)' },
            { name: 'demand_forecast_id', type: 'UUID' },
            { name: 'fraud_flags', type: 'JSONB DEFAULT \'[]\'' },
            { name: 'manual_review_required', type: 'BOOLEAN DEFAULT false' },
            { name: 'reviewed_by', type: 'UUID' },
            { name: 'reviewed_at', type: 'TIMESTAMP WITH TIME ZONE' },
            { name: 'source', type: "VARCHAR(30) DEFAULT 'web'" },
            { name: 'source_reference', type: 'VARCHAR(100)' },
            { name: 'customer_notes', type: 'TEXT' },
            { name: 'internal_notes', type: 'TEXT' },
            { name: 'created_by', type: 'UUID' },
            { name: 'updated_by', type: 'UUID' },
            { name: 'ip_address', type: 'VARCHAR(45)' },
            { name: 'user_agent', type: 'TEXT' },
            { name: 'created_at', type: 'TIMESTAMP WITH TIME ZONE DEFAULT NOW()' },
            { name: 'updated_at', type: 'TIMESTAMP WITH TIME ZONE DEFAULT NOW()' }
        ];

        for (const col of columnsToAdd) {
            try {
                await sequelize.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS ${col.name} ${col.type};`);
                console.log(`Column ${col.name} added or already exists.`);
            } catch (err) {
                console.warn(`Warning adding column ${col.name}: ${err.message}`);
            }
        }

        console.log('Orders table repair completed.');
        process.exit(0);
    } catch (error) {
        console.error('Error repairing orders table:', error);
        process.exit(1);
    }
}

repairOrders();
