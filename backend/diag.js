const { sequelize } = require('./src/config/database');

async function go() {
    const [pipeline] = await sequelize.query(
        "SELECT column_name, data_type FROM information_schema.columns WHERE table_name='order_pipeline' ORDER BY ordinal_position"
    );
    console.log('ORDER_PIPELINE:', JSON.stringify(pipeline));

    const [chat] = await sequelize.query(
        "SELECT column_name, data_type FROM information_schema.columns WHERE table_name='chat_history' ORDER BY ordinal_position"
    );
    console.log('CHAT_HISTORY:', JSON.stringify(chat));

    const [orders] = await sequelize.query(
        "SELECT column_name, data_type, column_default FROM information_schema.columns WHERE table_name='orders' AND column_name IN ('id','order_id') ORDER BY ordinal_position"
    );
    console.log('ORDERS PK:', JSON.stringify(orders));

    const [emps] = await sequelize.query(
        "SELECT column_name, data_type FROM information_schema.columns WHERE table_name='employees' AND column_name IN ('id','employee_id','status') ORDER BY ordinal_position"
    );
    console.log('EMPLOYEES:', JSON.stringify(emps));

    // Check employee count
    const [empCount] = await sequelize.query("SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status ILIKE 'active') as active FROM employees");
    console.log('EMPLOYEE COUNT:', JSON.stringify(empCount));

    process.exit();
}

go().catch(e => { console.error('ERROR:', e.message); process.exit(1); });
