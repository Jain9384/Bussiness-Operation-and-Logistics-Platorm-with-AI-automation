const fs = require('fs');
const path = require('path');
const db = require('./src/config/database');
require('dotenv').config({ path: './.env' });

async function run() {
    console.log('--- STARTING AI COMPATIBILITY MIGRATIONS ---');
    
    const migrations = [
        'src/database/migrations/001_ai_assistant_schema.sql',
        'src/database/migrations/002_rag_pipeline_additions.sql'
    ];

    for (const mig of migrations) {
        console.log(`\nExecuting: ${mig}`);
        try {
            const sql = fs.readFileSync(path.join(__dirname, mig), 'utf8');
            // Execute the entire file content as one query
            // The pg driver supports multiple statements separated by semicolons
            await db.sequelize.query(sql);
            console.log(`  ✓ Finished ${mig}`);
        } catch (err) {
            console.error(`  ❌ Error executing ${mig}: ${err.message.split('\n')[0]}`);
            // If it fails, maybe try to continue? 
        }
    }

    console.log('\n--- SEEDING KNOWLEDGE BASE ---');
    try {
        const { execSync } = require('child_process');
        console.log('Running: node src/scripts/seedKnowledgeBase.js');
        const output = execSync('node src/scripts/seedKnowledgeBase.js', { encoding: 'utf8' });
        console.log(output);
    } catch (err) {
        console.error('Seeding failed:', err.message);
        if (err.stdout) console.log(err.stdout);
    }
}

run().then(() => {
    console.log('\nMigration script execution completed.');
    process.exit(0);
}).catch(err => {
    console.error('Migration crashed:', err);
    process.exit(1);
});
