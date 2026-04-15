const { models } = require('./src/config/database');
const { Order, OrderItem, Customer, OrderPipeline, InventoryAsset, Employee } = models;

async function testFetch() {
    try {
        const id = 2; // Testing ID from subagent find
        console.log(`--- Fetching Order ${id} ---`);
        const order = await Order.findByPk(id, {
            include: [
                { model: OrderItem, as: 'items', include: [{ model: InventoryAsset, as: 'asset' }] },
                { model: OrderPipeline, as: 'pipeline_history' },
                { model: Customer, as: 'customer' },
                { model: Employee, as: 'assigned_employee', attributes: ['name', 'first_name', 'last_name', 'status', 'employee_id'] }
            ]
        });
        if (!order) {
            console.log('Order not found');
        } else {
            console.log('Order found:', order.order_id);
        }
        process.exit(0);
    } catch (e) {
        console.error('--- FETCH FAILED ---');
        console.error(e);
        process.exit(1);
    }
}
testFetch();
