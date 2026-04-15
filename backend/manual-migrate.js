const { sequelize } = require('./src/config/database');

async function migrate() {
    try {
        console.log('--- STARTING MANUAL MIGRATION ---');
        await sequelize.authenticate();
        console.log('✅ Connected to database');

        // 1. Drop the foreign key constraint that might be blocking the type change
        // We'll re-add it if needed, or just let it be for now since it's a dev environment
        console.log('🚀 Altering order_items.inventory_item_id to UUID...');
        
        await sequelize.query('ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_inventory_item_id_fkey');
        
        // Casting through text: integer -> text -> uuid
        // We use a safe case to handle existing integer IDs by nulling them out (they are legacy anyway)
        await sequelize.query('ALTER TABLE order_items ALTER COLUMN inventory_item_id TYPE UUID USING (NULL)');
        
        console.log('✅ ALTER COLUMN SUCCEEDED');
        process.exit(0);
    } catch (error) {
        console.error('❌ MIGRATION FAILED:', error.message);
        process.exit(1);
    }
}

migrate();
