const { sequelize, Order, Supplier, EscalationTicket, Inventory } = require('../src/models');

async function seedDelays() {
  try {
    console.log('--- SEEDING EXTENDED DELAY DATA ---');
    // Ensure suppliers
    await Supplier.findOrCreate({ where: { name: 'Tech Solutions' }, defaults: { name: 'Tech Solutions' } });
    await Supplier.findOrCreate({ where: { name: 'Green Grocers Ltd' }, defaults: { name: 'Green Grocers Ltd' } });
    await Supplier.findOrCreate({ where: { name: 'ABC Cement' }, defaults: { name: 'ABC Cement' } });

    // Ensure we have some base orders that show up on the heatmap
    const locations = ['Chennai', 'San Jose', 'Berkeley', 'London', 'Tokyo'];
    
    for (let i = 0; i < 20; i++) {
       const isDelayed = i % 2 === 0; // 50% delayed
       const location = locations[i % locations.length];
       const supplierId = (i % 3) + 1;
       
       const expected = new Date();
       expected.setDate(expected.getDate() - (isDelayed ? 4 : -2)); // If delayed, expected 4 days ago
       
       const actual = isDelayed && (i % 4 === 0) ? new Date(expected.getTime() + 86400000 * 2) : null;
       
       const order = await Order.create({
         order_number: `DL-ORD-${Date.now()}-${i}`,
         customer_id: 1,
         total_amount: Math.floor(Math.random() * 500) + 50,
         status: isDelayed && !actual ? 'processing' : 'delivered',
         shipping_address: { address: `Generated Address ${i}` },
         location: location,
         supplier_id: supplierId,
         expected_delivery: expected,
         actual_delivery: actual
       });

       if (isDelayed) {
         await EscalationTicket.create({
           order_id: order.order_id,
           issue: 'Order delayed significantly',
           priority: 'HIGH'
         });
       }
    }
    console.log('✅ Delay Data Seeded successfully');
    process.exit(0);
  } catch (err) {
    console.error('Seed Error:', err);
    process.exit(1);
  }
}
seedDelays();
