const { sequelize, models } = require('../src/config/database');
const { Shipment, Tracking, Vehicle, Order } = models;

async function seed() {
    try {
        await sequelize.authenticate();
        console.log('Seeding Logistics Engine...');

        // 1. Get an existing order
        const order = await Order.findOne();
        if (!order) {
            console.error('No orders found to link shipments to. Please seed orders first.');
            process.exit(1);
        }

        // 2. Seed Vehicles
        const vehicles = await Vehicle.bulkCreate([
            { vehicle_id: 'VH-CH-001', driver_name: 'Rajesh Kumar', status: 'ACTIVE' },
            { vehicle_id: 'VH-CH-002', driver_name: 'Suresh Raina', status: 'ACTIVE' },
            { vehicle_id: 'VH-CH-003', driver_name: 'Amit Shah', status: 'IDLE' },
            { vehicle_id: 'VH-CH-004', driver_name: 'Vikram Singh', status: 'ACTIVE' },
            { vehicle_id: 'VH-CH-005', driver_name: 'Karan Mehra', status: 'IDLE' }
        ], { ignoreDuplicates: true });

        // 3. Seed Shipments with Raw SQL to avoid ID issues
        console.log('Inserting individual shipments via Raw SQL...');
        const shipmentData = [
            ['SHP-CH-101', order.id, 'Chennai Depot', 'Bangalore Hub', 'In Transit', 'LOW', 0, 'Vellore'],
            ['SHP-MU-202', order.id, 'Mumbai Port', 'Pune Distribution', 'DELAYED', 'HIGH', 3, 'Lonavala'],
            ['SHP-DE-303', order.id, 'Delhi Main', 'Gurgaon Site', 'Delivered', 'LOW', 0, 'Gurgaon Site'],
            ['SHP-KO-404', order.id, 'Kolkata Dock', 'Howrah Warehouse', 'Processing', 'LOW', 0, 'Kolkata Dock']
        ];

        for (const shp of shipmentData) {
            await sequelize.query(`
                INSERT INTO shipments (origin, order_id, origin, destination, status, risk_level, delay_days, current_location, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
            `, { replacements: [shp[0], shp[1], shp[2], shp[3], shp[4], shp[5], shp[6], shp[7]] });
        }

        // 4. Seed Tracking History
        for (const shipment of shipments) {
            await Tracking.create({
                shipment_id: shipment.id,
                location: shipment.current_location,
                status: shipment.status
            });
        }

        console.log('Logistics Engine Seeded Successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
}

seed();
