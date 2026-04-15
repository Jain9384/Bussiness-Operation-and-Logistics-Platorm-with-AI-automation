const { Client } = require('pg');
const c = new Client({ host: 'localhost', port: 5432, database: 'logistics_platform', user: 'postgres', password: 'postgres' });
c.connect().then(() =>
    c.query(`SELECT column_name, data_type, column_default, is_nullable FROM information_schema.columns WHERE table_name='orders' ORDER BY ordinal_position`)
).then(r => {
    console.log('ORDERS COLUMNS:');
    r.rows.forEach(row => console.log(`  ${row.column_name} | ${row.data_type} | default: ${row.column_default} | nullable: ${row.is_nullable}`));
    c.end();
}).catch(e => { console.error('ERROR:', e.message); c.end(); });
