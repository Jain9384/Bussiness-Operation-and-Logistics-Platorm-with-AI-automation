const { Inventory } = require('./src/config/database');

async function verify() {
    try {
        console.log('Creating test inventory item with price: 100');
        const item = await Inventory.create({
            product_name: 'TEST_ITEM_PRICING',
            sku: 'TEST_SKU_' + Date.now(),
            location: 'TEST_LOC',
            current_stock: 100,
            available_quantity: 100,
            price: 100.00
        });

        console.log('ITEM CREATED:');
        console.log('Price:', item.price);
        console.log('GST (Expected 18.00):', item.gst);
        console.log('Final Price (Expected 118.00):', item.final_price);

        if (parseFloat(item.gst) === 18.00 && parseFloat(item.final_price) === 118.00) {
            console.log('VERIFICATION SUCCESS: Automatic calculation is working correctly.');
        } else {
            console.error('VERIFICATION FAILURE: Calculation mismatch.');
        }

        // Cleanup
        await item.destroy({ force: true });
        console.log('Test item cleaned up.');

    } catch (error) {
        console.error('Verification Error:', error);
    } finally {
        process.exit(0);
    }
}

verify();
