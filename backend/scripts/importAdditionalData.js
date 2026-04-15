/**
 * Import Additional Logistics Data
 * This script imports the full dataset from the uploaded CSV images
 */

const { sequelize, Tracking, Shipment, OrderData } = require('../src/config/database');

// Additional tracking data from the second image
const additionalTrackingData = [
    { tracking_id: 'TRK-D991', origin_country: 'Japan', destination_country: 'Australia', shipping_method: 'Air', package_weight: 4.1, customs_value: 310, delivery_status: 'Held in Customs', transit_time_days: 7, carbon_footprint: 18.4, anomaly_flag: true },
    { tracking_id: 'TRK-E230', origin_country: 'India', destination_country: 'UK', shipping_method: 'Sea', package_weight: 42, customs_value: 2100, delivery_status: 'In Transit', transit_time_days: 28, carbon_footprint: 88.2, anomaly_flag: false },
    { tracking_id: 'TRK-F447', origin_country: 'USA', destination_country: 'Canada', shipping_method: 'Road', package_weight: 12.5, customs_value: 540.75, delivery_status: 'Delivered', transit_time_days: 3, carbon_footprint: 6.1, anomaly_flag: false },
    { tracking_id: 'TRK-G118', origin_country: 'South Korea', destination_country: 'Germany', shipping_method: 'Air', package_weight: 1.2, customs_value: 220, delivery_status: 'Delivered', transit_time_days: 4, carbon_footprint: 6.8, anomaly_flag: false },
    { tracking_id: 'TRK-H663', origin_country: 'Mexico', destination_country: 'USA', shipping_method: 'Road', package_weight: 8.4, customs_value: 150.25, delivery_status: 'Delivered', transit_time_days: 2, carbon_footprint: 3.5, anomaly_flag: false },
    { tracking_id: 'TRK-I302', origin_country: 'China', destination_country: 'Nigeria', shipping_method: 'Sea', package_weight: 25.6, customs_value: 890, delivery_status: 'Delivered', transit_time_days: 35, carbon_footprint: 72.4, anomaly_flag: true },
    { tracking_id: 'TRK-J771', origin_country: 'Italy', destination_country: 'UAE', shipping_method: 'Air', package_weight: 3.15, customs_value: 670.5, delivery_status: 'In Transit', transit_time_days: 3, carbon_footprint: 14.2, anomaly_flag: false },
    { tracking_id: 'TRK-K904', origin_country: 'UK', destination_country: 'Ireland', shipping_method: 'Sea', package_weight: 5.5, customs_value: 110, delivery_status: 'Delivered', transit_time_days: 2, carbon_footprint: 2.8, anomaly_flag: false },
    { tracking_id: 'TRK-L225', origin_country: 'Brazil', destination_country: 'Portugal', shipping_method: 'Air', package_weight: 6.8, customs_value: 430, delivery_status: 'Held in Customs', transit_time_days: 6, carbon_footprint: 28.5, anomaly_flag: true },
    { tracking_id: 'TRK-M336', origin_country: 'Thailand', destination_country: 'Japan', shipping_method: 'Sea', package_weight: 18.25, customs_value: 1150, delivery_status: 'Delivered', transit_time_days: 12, carbon_footprint: 38.1, anomaly_flag: false },
    { tracking_id: 'TRK-N449', origin_country: 'Germany', destination_country: 'South Africa', shipping_method: 'Air', package_weight: 2.1, customs_value: 520, delivery_status: 'In Transit', transit_time_days: 5, carbon_footprint: 15.4, anomaly_flag: false },
    { tracking_id: 'TRK-O550', origin_country: 'France', destination_country: 'Spain', shipping_method: 'Road', package_weight: 10.2, customs_value: 180.5, delivery_status: 'Delivered', transit_time_days: 2, carbon_footprint: 1.8, anomaly_flag: false },
    { tracking_id: 'TRK-P661', origin_country: 'USA', destination_country: 'Australia', shipping_method: 'Air', package_weight: 0.5, customs_value: 1200, delivery_status: 'Delivered', transit_time_days: 6, carbon_footprint: 5.2, anomaly_flag: false },
    { tracking_id: 'TRK-Q772', origin_country: 'China', destination_country: 'USA', shipping_method: 'Sea', package_weight: 33.4, customs_value: 4500, delivery_status: 'In Transit', transit_time_days: 18, carbon_footprint: 92.6, anomaly_flag: false },
    { tracking_id: 'TRK-R883', origin_country: 'Singapore', destination_country: 'India', shipping_method: 'Air', package_weight: 1.45, customs_value: 340, delivery_status: 'Delivered', transit_time_days: 3, carbon_footprint: 7.1, anomaly_flag: false },
    { tracking_id: 'TRK-S994', origin_country: 'Turkey', destination_country: 'Russia', shipping_method: 'Road', package_weight: 20, customs_value: 600, delivery_status: 'In Transit', transit_time_days: 8, carbon_footprint: 12.4, anomaly_flag: false },
    { tracking_id: 'TRK-T115', origin_country: 'Canada', destination_country: 'Mexico', shipping_method: 'Air', package_weight: 4.3, customs_value: 290.75, delivery_status: 'Delivered', transit_time_days: 5, carbon_footprint: 19.2, anomaly_flag: false },
    { tracking_id: 'TRK-V337', origin_country: 'Indonesia', destination_country: 'USA', shipping_method: 'Sea', package_weight: 55, customs_value: 3200, delivery_status: 'Delivered', transit_time_days: 25, carbon_footprint: 145, anomaly_flag: false },
    { tracking_id: 'TRK-W448', origin_country: 'Spain', destination_country: 'Argentina', shipping_method: 'Air', package_weight: 2.75, customs_value: 410.2, delivery_status: 'In Transit', transit_time_days: 7, carbon_footprint: 16.8, anomaly_flag: false },
    { tracking_id: 'TRK-X559', origin_country: 'Poland', destination_country: 'Germany', shipping_method: 'Road', package_weight: 14.2, customs_value: 220, delivery_status: 'Delivered', transit_time_days: 1, carbon_footprint: 1.5, anomaly_flag: false },
    { tracking_id: 'TRK-Y660', origin_country: 'China', destination_country: 'UK', shipping_method: 'Air', package_weight: 1.8, customs_value: 180, delivery_status: 'Delivered', transit_time_days: 4, carbon_footprint: 9.4, anomaly_flag: false }
];

// Sample of additional orders data from the first image (first 20 rows)
const additionalOrdersData = [
    { price: 11.13968, available_qty: 34, revenue: 3577.75, customer_type: 'Unknown', stock_level: 1, lead_time_days: 10, circle_time_days: 69, shipping_carrier: 'Carrier B', shipping_cost: 8.054479, supplier_location: 'Supplier Mumbai', route: 'Route C', lead_time_product: 12, manufacture_lead_time: 571, inspection_status: 'Pending', defect_rate: 27, transport_mode: 'Air', costs: 5.08092 },
    { price: 13.14555, available_qty: 96, revenue: 7795.85, customer_type: 'Male', stock_level: 32, lead_time_days: 13, circle_time_days: 29, shipping_carrier: 'Carrier A', shipping_cost: 3.775959, supplier_location: 'Supplier Chennai', route: 'Route A', lead_time_product: 25, manufacture_lead_time: 937, inspection_status: 'Pending', defect_rate: 29, transport_mode: 'Road', costs: 32.42373 },
    { price: 1.499976, available_qty: 87, revenue: 147, customer_type: 'Non-binary', stock_level: 90, lead_time_days: 27, circle_time_days: 68, shipping_carrier: 'Carrier B', shipping_cost: 4.44409, supplier_location: 'Supplier Bangalore', route: 'Route A', lead_time_product: 15, manufacture_lead_time: 534, inspection_status: 'Fail', defect_rate: 17, transport_mode: 'Road', costs: 2.77939 },
    { price: 7.638313, available_qty: 44, revenue: 65, customer_type: 'Male', stock_level: 11, lead_time_days: 15, circle_time_days: 58, shipping_carrier: 'Carrier C', shipping_cost: 3.88035, supplier_location: 'Supplier Kolkata', route: 'Route A', lead_time_product: 14, manufacture_lead_time: 514, inspection_status: 'Fail', defect_rate: 4, transport_mode: 'Sea', costs: 1.85045 },
    { price: 12.65438, available_qty: 56, revenue: 426, customer_type: 'Female', stock_level: 93, lead_time_days: 17, circle_time_days: 11, shipping_carrier: 'Carrier B', shipping_cost: 2.34833, supplier_location: 'Supplier Bangalore', route: 'Route C', lead_time_product: 22, manufacture_lead_time: 564, inspection_status: 'Fail', defect_rate: 1, transport_mode: 'Road', costs: 9.36817 },
    { price: 8.46718, available_qty: 3, revenue: 130, customer_type: 'Male', stock_level: 5, lead_time_days: 12, circle_time_days: 93, shipping_carrier: 'Carrier A', shipping_cost: 4.45543, supplier_location: 'Supplier Bangalore', route: 'Route B', lead_time_product: 13, manufacture_lead_time: 708, inspection_status: 'Fail', defect_rate: 3, transport_mode: 'Sea', costs: 3.72805 },
    { price: 15.7978, available_qty: 11, revenue: 595, customer_type: 'Non-binary', stock_level: 51, lead_time_days: 13, circle_time_days: 80, shipping_carrier: 'Carrier C', shipping_cost: 9.07211, supplier_location: 'Supplier Kolkata', route: 'Route B', lead_time_product: 18, manufacture_lead_time: 830, inspection_status: 'Pass', defect_rate: 5, transport_mode: 'Road', costs: 2.36272 }
];

async function importAdditionalData() {
    try {
        console.log('🔧 Importing additional logistics data...\n');

        await sequelize.authenticate();
        console.log('✅ Database connected\n');

        // Import additional tracking data
        console.log('📦 Importing additional tracking records...');
        let trackingImported = 0;
        for (const data of additionalTrackingData) {
            try {
                await Tracking.upsert(data);
                trackingImported++;
            } catch (err) {
                console.log(`  ⚠️  Skipped ${data.tracking_id}: ${err.message}`);
            }
        }
        console.log(`✅ Imported ${trackingImported} additional tracking records\n`);

        // Import additional orders data
        console.log('📊 Importing additional orders data...');
        let ordersImported = 0;
        for (const data of additionalOrdersData) {
            try {
                await OrderData.create(data);
                ordersImported++;
            } catch (err) {
                console.log(`  ⚠️  Skipped order: ${err.message}`);
            }
        }
        console.log(`✅ Imported ${ordersImported} additional order records\n`);

        // Display final summary
        const trackingCount = await Tracking.count();
        const shipmentCount = await Shipment.count();
        const orderDataCount = await OrderData.count();

        console.log('═══════════════════════════════');
        console.log('✨ IMPORT COMPLETE!');
        console.log('═══════════════════════════════');
        console.log(`Total Tracking:    ${trackingCount} records`);
        console.log(`Total Shipments:   ${shipmentCount} records`);
        console.log(`Total Orders Data: ${orderDataCount} records`);
        console.log('═══════════════════════════════\n');
        console.log('🎉 Refresh your browser to see the new data!\n');

        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        process.exit(1);
    }
}

importAdditionalData();
