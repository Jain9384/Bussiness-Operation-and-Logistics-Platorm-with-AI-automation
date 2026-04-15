
const { Sequelize, DataTypes, Model } = require('sequelize');
require('dotenv').config({ path: './backend/.env' });

const sequelize = new Sequelize(
  process.env.DB_NAME || 'logistics_platform',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    dialect: 'postgres',
    logging: false
  }
);

class Inventory extends Model {}
Inventory.init({
    inventory_id: { type: DataTypes.INTEGER, primaryKey: true },
    product_name: DataTypes.STRING,
    available_quantity: DataTypes.INTEGER,
    current_stock: DataTypes.INTEGER,
    reserved_quantity: DataTypes.INTEGER
}, { sequelize, modelName: 'Inventory', tableName: 'inventory', timestamps: false });

async function testLockingDirectly() {
    try {
        await sequelize.authenticate();
        
        // Find product
        const testProduct = await Inventory.findOne({ where: { available_quantity: { [Sequelize.Op.gt]: 0 } } });
        if (!testProduct) return console.log('No stock');

        // Reset to 10
        await Inventory.update({ available_quantity: 10 }, { where: { inventory_id: testProduct.inventory_id } });
        console.log(`\n--- SETUP COMPLETED --- Product: ${testProduct.product_name} Stock: 10`);

        const placeOrder = async (orderId) => {
            const transaction = await sequelize.transaction();
            try {
                const invItem = await Inventory.findByPk(testProduct.inventory_id, {
                    transaction,
                    lock: transaction.LOCK.UPDATE
                });

                if (invItem.available_quantity < 7) throw new Error('Insufficient Stock');

                await new Promise(r => setTimeout(r, 1000)); // Hold lock
                invItem.available_quantity -= 7;
                await invItem.save({ transaction });
                await transaction.commit();
                console.log(`Order ${orderId}: SUCCESS`);
                return true;
            } catch (err) {
                await transaction.rollback();
                console.log(`Order ${orderId}: FAILED - ${err.message}`);
                return false;
            }
        };

        console.log(`\n--- LAUNCHING CONCURRENT TRANSACTIONS ---`);
        const results = await Promise.all([placeOrder(1), placeOrder(2)]);
        const successCount = results.filter(r => r).length;

        const finalItem = await Inventory.findByPk(testProduct.inventory_id);
        console.log(`\n--- FINAL RESULTS ---`);
        console.log(`Successful orders: ${successCount}`);
        console.log(`Final stock: ${finalItem.available_quantity}`);

        if (successCount === 1 && finalItem.available_quantity === 3) {
            console.log('\n✅ VERIFICATION PASSED: Database locking works perfectly.');
        } else {
            console.log('\n❌ VERIFICATION FAILED.');
        }
    } finally {
        await sequelize.close();
    }
}

testLockingDirectly();
