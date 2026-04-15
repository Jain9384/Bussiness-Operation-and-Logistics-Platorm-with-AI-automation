const { Inventory, InventoryHistory, LowStockAlert } = require('./backend/src/models');
const { sequelize } = require('./backend/src/config/database');

async function reproduce() {
    const transaction = await sequelize.transaction();
    try {
        const id = 2; // Testing with id 2
        const item = await Inventory.findByPk(id, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!item) {
            console.log('Item not found');
            await transaction.rollback();
            return;
        }

        console.log('Item found:', item.product_name);
        item.available_quantity += 1;
        await item.save({ transaction });
        console.log('Item saved');

        await LowStockAlert.update(
            { status: 'resolved', resolved_at: new Date() },
            { where: { inventory_id: id, status: 'active' }, transaction }
        );
        console.log('Alerts updated');

        await InventoryHistory.create({
            inventory_id: id,
            transaction_type: 'restock',
            quantity_change: 1,
            quantity_before: item.available_quantity - 1,
            quantity_after: item.available_quantity,
            unit_cost: 0,
            total_cost: 0,
            reference_type: 'manual',
            notes: 'repro test'
        }, { transaction });
        console.log('History created');

        await transaction.commit();
        console.log('Success!');
        process.exit(0);
    } catch (error) {
        console.error('REPRO ERROR:');
        console.error(error);
        if (error.sql) console.error('SQL:', error.sql);
        await transaction.rollback();
        process.exit(1);
    }
}

reproduce();
