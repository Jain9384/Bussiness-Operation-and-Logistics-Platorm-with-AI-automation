// Full diagnostic + auto-fix script
const { sequelize } = require('./src/config/database');

async function go() {
    console.log('\n======= SCHEMA DIAGNOSTICS =======\n');

    const [pipeline] = await sequelize.query(
        "SELECT column_name, data_type, column_default FROM information_schema.columns WHERE table_name='order_pipeline' ORDER BY ordinal_position"
    );
    console.log('ORDER_PIPELINE columns:', JSON.stringify(pipeline, null, 2));

    const [chat] = await sequelize.query(
        "SELECT column_name, data_type FROM information_schema.columns WHERE table_name='chat_history' ORDER BY ordinal_position"
    );
    console.log('CHAT_HISTORY columns:', JSON.stringify(chat, null, 2));

    const [emps] = await sequelize.query(
        "SELECT id, employee_id, first_name, status FROM employees LIMIT 5"
    );
    console.log('EMPLOYEES sample:', JSON.stringify(emps, null, 2));

    const [ordersSample] = await sequelize.query(
        "SELECT order_id, order_number, status FROM orders LIMIT 3"
    );
    console.log('ORDERS sample:', JSON.stringify(ordersSample, null, 2));

    process.exit(0);
}

go().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
