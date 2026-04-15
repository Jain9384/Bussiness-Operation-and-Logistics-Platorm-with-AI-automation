const { sequelize } = require('./src/config/database');
const fs = require('fs');

async function main() {
  try {
    await sequelize.authenticate();

    // Get actual DB columns for orders
    const [dbCols] = await sequelize.query(
      "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'orders' ORDER BY ordinal_position"
    );
    const dbColNames = dbCols.map(r => r.column_name);

    // Get model-expected columns from the Order model
    const Order = require('./src/models/Order');
    const modelCols = Object.keys(Order.rawAttributes || {});

    const missing = modelCols.filter(c => !dbColNames.includes(c));
    const extra = dbColNames.filter(c => !modelCols.includes(c));

    const output = {
      dbColumns: dbColNames,
      modelColumns: modelCols,
      missingInDB: missing,
      extraInDB: extra
    };

    fs.writeFileSync('orders_schema_diff.json', JSON.stringify(output, null, 2));
    console.log('DB columns:', dbColNames.length);
    console.log('Model columns:', modelCols.length);
    console.log('Missing in DB:', missing.join(', '));
    console.log('Extra in DB:', extra.join(', '));
  } catch (e) {
    console.error(e.message);
  } finally {
    await sequelize.close();
  }
}
main();
