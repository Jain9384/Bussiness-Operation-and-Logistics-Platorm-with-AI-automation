require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const client = new Client({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'logistics_platform',
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
});

async function runSchema() {
    try {
        await client.connect();
        console.log(`Connected to database ${client.database}`);

        const schemaPath = path.join(__dirname, '..', 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Executing schema.sql...');
        await client.query(schemaSql);
        console.log('Schema executed successfully.');

    } catch (err) {
        fs.writeFileSync('error.json', JSON.stringify(err, Object.getOwnPropertyNames(err), 2));
        console.error('Check error.json for details.');
        process.exit(1);
    } finally {
        await client.end();
    }
}

runSchema();
