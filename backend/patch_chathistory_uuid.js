const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/logistics_platform'
});

async function patch() {
    try {
        console.log('--- Patching chat_history table to UUID ---');
        
        console.log('Executing migration query (Clearing table for fresh UUID start)...');
        await pool.query(`
            -- Clear data as it's dev-only and incompatible with new UUID PKs
            TRUNCATE TABLE chat_history CASCADE;

            -- Drop foreign key if exists
            ALTER TABLE chat_history DROP CONSTRAINT IF EXISTS chat_history_user_id_fkey;
            
            -- Drop existing user_id column and recreate as UUID
            ALTER TABLE chat_history DROP COLUMN IF EXISTS user_id;
            
            -- Re-add as UUID
            ALTER TABLE chat_history ADD COLUMN user_id UUID NOT NULL;
            
            -- Add foreign key reference to users.id
            ALTER TABLE chat_history ADD CONSTRAINT chat_history_user_id_fkey 
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
        `);
        console.log('Migration completed successfully.');
        
    } catch (e) {
        console.error('Migration failed:', e.message);
    } finally {
        await pool.end();
    }
}

patch();
