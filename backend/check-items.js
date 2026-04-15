const { sequelize } = require('./src/models');

async function checkOrderItems() {
    try {
        const [results] = await sequelize.query("SELECT * FROM order_items LIMIT 5");
        console.log("Samples from 'order_items':");
        console.log(JSON.stringify(results, null, 2));
        process.exit(0);
    } catch (err) {
        console.error("Error checking order_items:", err.message);
        process.exit(1);
    }
}
checkOrderItems();
