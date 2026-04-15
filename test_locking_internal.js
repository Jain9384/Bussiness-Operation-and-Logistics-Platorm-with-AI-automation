
const { sequelize, User, Inventory, Order, OrderItem } = require('./backend/src/config/database');
const { Op } = require('sequelize');

async function testLockingDirectly() {
    try {
        console.log('Initializing database connection...');
        await sequelize.authenticate();
        
        // 1. Setup - Find a product and set its stock to 10 for clean testing
        const testProduct = await Inventory.findOne({ where: { available_quantity: { [Op.gt]: 0 } } });
        if (!testProduct) {
            console.error('No products with stock found.');
            return;
        }

        console.log(`\n--- SETUP ---`);
        console.log(`Product: ${testProduct.product_name}`);
        console.log(`Original Stock: ${testProduct.available_quantity}`);
        
        testProduct.available_quantity = 10;
        await testProduct.save();
        console.log(`Stock reset to 10 for test.`);

        const user = await User.findOne();
        if (!user) {
            console.error('No user found to attribute order.');
            return;
        }

        // 2. Define concurrent task
        const placeOrder = async (orderId) => {
            const transaction = await sequelize.transaction();
            try {
                console.log(`Order ${orderId}: Starting transaction...`);
                
                // SELECT FOR UPDATE
                const invItem = await Inventory.findByPk(testProduct.inventory_id, {
                    transaction,
                    lock: transaction.LOCK.UPDATE
                });

                console.log(`Order ${orderId}: Lock acquired. Stock check: ${invItem.available_quantity}`);

                if (invItem.available_quantity < 7) {
                    console.log(`Order ${orderId}: INSUFFICIENT STOCK. Failing.`);
                    throw new Error('Insufficient Stock');
                }

                // Artificial delay to hold the lock
                console.log(`Order ${orderId}: Holding lock for 2 seconds...`);
                await new Promise(r => setTimeout(r, 2000));

                invItem.available_quantity -= 7;
                await invItem.save({ transaction });
                
                await transaction.commit();
                console.log(`Order ${orderId}: SUCCESS. Remaining stock: ${invItem.available_quantity}`);
                return { success: true };
            } catch (err) {
                await transaction.rollback();
                console.log(`Order ${orderId}: FAILED - ${err.message}`);
                return { success: false, error: err.message };
            }
        };

        console.log(`\n--- LAUNCHING CONCURRENT TRANSACTIONS ---`);
        console.log(`Sending 2 orders of 7 units each (Total 14, but only 10 available).`);
        console.log(`Expected result: One should succeed, the other MUST fail.`);

        const results = await Promise.all([
            placeOrder(1),
            placeOrder(2)
        ]);

        const successful = results.filter(r => r.success).length;
        console.log(`\n--- FINAL RESULTS ---`);
        console.log(`Successful orders: ${successful}`);
        
        const finalItem = await Inventory.findByPk(testProduct.inventory_id);
        console.log(`Final stock level: ${finalItem.available_quantity}`);

        if (successful === 1 && finalItem.available_quantity === 3) {
            console.log('\n✅ VERIFICATION PASSED: Locking prevented overselling.');
        } else {
            console.log('\n❌ VERIFICATION FAILED: Overselling or unexpected state.');
        }

    } catch (err) {
        console.error('Test failed:', err);
    } finally {
        await sequelize.close();
    }
}

testLockingDirectly();
