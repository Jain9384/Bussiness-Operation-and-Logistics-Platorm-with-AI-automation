const { sequelize } = require('./src/config/database');

const sql = `
CREATE OR REPLACE FUNCTION detect_low_stock() 
RETURNS TRIGGER AS $$ 
BEGIN 
    IF NEW.quantity <= NEW.critical_threshold THEN 
        -- Check if an active risk already exists for this SKU to avoid duplicates
        IF NOT EXISTS (
            SELECT 1 FROM risks 
            WHERE reference_id = NEW.sku 
            AND risk_type = 'Low Stock' 
            AND status = 'active'
        ) THEN
            INSERT INTO risks(
                id, 
                risk_type, 
                risk_level, 
                risk_score, 
                reason, 
                status, 
                source_module, 
                reference_id, 
                created_at, 
                updated_at
            ) VALUES (
                gen_random_uuid(), 
                'Low Stock', 
                'High', 
                8.5, 
                'Inventory level for ' || NEW.asset_name || ' is ' || NEW.quantity || ' (Threshold: ' || NEW.critical_threshold || ')', 
                'active', 
                'inventory', 
                NEW.sku, 
                NOW(), 
                NOW()
            );
        END IF;
    END IF; 
    RETURN NEW; 
END; 
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS low_stock_trigger ON inventory_assets;
CREATE TRIGGER low_stock_trigger 
AFTER UPDATE OR INSERT ON inventory_assets 
FOR EACH ROW 
EXECUTE FUNCTION detect_low_stock();
`;

async function apply() {
    try {
        console.log('Applying Low Stock Trigger...');
        await sequelize.query(sql);
        console.log('✅ Trigger applied successfully!');
        process.exit(0);
    } catch (e) {
        console.error('❌ Failed to apply trigger:', e.message);
        process.exit(1);
    }
}

apply();
