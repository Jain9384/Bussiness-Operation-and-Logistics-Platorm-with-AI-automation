const { Tracking, Shipment, OrderData, sequelize } = require('../src/config/database');
const logger = require('../src/utils/logger');

/**
 * Sample data for tracking table
 * Based on the uploaded CSV images
 */
const trackingData = [
    {
        tracking_id: 'TRK-A882',
        origin_country: 'Germany',
        destination_country: 'USA',
        shipping_method: 'Air',
        package_weight: 2.45,
        customs_value: 450,
        delivery_status: 'Delivered',
        transit_time_days: 4,
        carbon_footprint: 12.5,
        anomaly_flag: false
    },
    {
        tracking_id: 'TRK-B104',
        origin_country: 'China',
        destination_country: 'Brazil',
        shipping_method: 'Sea',
        package_weight: 15.2,
        customs_value: 1200.5,
        delivery_status: 'In Transit',
        transit_time_days: 22,
        carbon_footprint: 45.8,
        anomaly_flag: false
    },
    {
        tracking_id: 'TRK-C552',
        origin_country: 'Vietnam',
        destination_country: 'France',
        shipping_method: 'Air',
        package_weight: 0.85,
        customs_value: 85.2,
        delivery_status: 'Delivered',
        transit_time_days: 5,
        carbon_footprint: 4.2,
        anomaly_flag: false
    },
    {
        tracking_id: 'TRK-U226',
        origin_country: 'Netherlands',
        destination_country: 'China',
        shipping_method: 'Air',
        package_weight: 0.95,
        customs_value: 950,
        delivery_status: 'Held in Customs',
        transit_time_days: 8,
        carbon_footprint: 6.5,
        anomaly_flag: true
    }
];

/**
 * Sample data for shipments table
 */
const shipmentsData = [
    {
        shipment_id: 'SHP-1001',
        origin_region: 'East_Asia',
        destination_region: 'North_America',
        vessel_class: 'Post-Panamax',
        transit_distance_nm: 6200,
        weather_score: 2.4,
        port_congestion: 0.15,
        carrier_reliability: 94.20,
        is_delayed: 'No',
        delay_reason: 'None'
    },
    {
        shipment_id: 'SHP-1002',
        origin_region: 'South_Asia',
        destination_region: 'Europe',
        vessel_class: 'Suezmax',
        transit_distance_nm: 8400,
        weather_score: 7.8,
        port_congestion: 0.82,
        carrier_reliability: 88.5,
        is_delayed: 'Yes',
        delay_reason: 'Heavy_Storms'
    },
    {
        shipment_id: 'SHP-1003',
        origin_region: 'Europe',
        destination_region: 'North_America',
        vessel_class: 'Feeder',
        transit_distance_nm: 5100,
        weather_score: 3.1,
        port_congestion: 0.45,
        carrier_reliability: 82.0,
        is_delayed: 'No',
        delay_reason: 'None'
    }
];

/**
 * Sample data for orders_data table
 */
const ordersData = [
    {
        price: 83.08,
        available_qty: 65,
        revenue: 802.0,
        customer_type: 'Non-binary',
        stock_level: 88,
        lead_time_days: 7,
        circle_time_days: 16,
        shipping_carrier: 'Carrier A',
        shipping_cost: 4.1,
        supplier_location: 'Supplier Mumbai',
        route: 'Route C',
        lead_time_product: 28,
        manufacture_lead_time: 29.5,
        inspection_status: 'Pass',
        defect_rate: 4.0,
        transport_mode: 'Road',
        costs: 87.752
    },
    {
        price: 14.8435,
        available_qty: 95,
        revenue: 7460.9,
        customer_type: 'Female',
        stock_level: 53,
        lead_time_days: 30,
        circle_time_days: 37,
        shipping_carrier: 'Carrier A',
        shipping_cost: 3.7657,
        supplier_location: 'Supplier Mumbai',
        route: 'Route B',
        lead_time_product: 23,
        manufacture_lead_time: 51.7,
        inspection_status: 'Pending',
        defect_rate: 30.0,
        transport_mode: 'Road',
        costs: 503.066
    },
    {
        price: 11.187,
        available_qty: 34,
        revenue: 8577.5,
        customer_type: 'Male',
        stock_level: 1,
        lead_time_days: 19,
        circle_time_days: 88,
        shipping_carrier: 'Carrier B',
        shipping_cost: 8.5648,
        supplier_location: 'Supplier Kolkata',
        route: 'Route A',
        lead_time_product: 12,
        manufacture_lead_time: 37.1,
        inspection_status: 'Pass',
        defect_rate: 27.0,
        transport_mode: 'Road',
        costs: 14150
    }
];

/**
 * Import data into database
 */
async function importData() {
    try {
        logger.info('Starting data import...');

        // Test database connection
        await sequelize.authenticate();
        logger.info('Database connection established');

        // Import tracking data
        logger.info('Importing tracking data...');
        for (const data of trackingData) {
            await Tracking.upsert(data);
        }
        logger.info(`Imported ${trackingData.length} tracking records`);

        // Import shipments data
        logger.info('Importing shipments data...');
        for (const data of shipmentsData) {
            await Shipment.upsert(data);
        }
        logger.info(`Imported ${shipmentsData.length} shipment records`);

        // Import orders data
        logger.info('Importing orders data...');
        for (const data of ordersData) {
            await OrderData.create(data);
        }
        logger.info(`Imported ${ordersData.length} order data records`);

        logger.info('Data import completed successfully!');

        // Display summary
        const trackingCount = await Tracking.count();
        const shipmentCount = await Shipment.count();
        const orderDataCount = await OrderData.count();

        console.log('\n=== Import Summary ===');
        console.log(`Tracking records: ${trackingCount}`);
        console.log(`Shipment records: ${shipmentCount}`);
        console.log(`Order data records: ${orderDataCount}`);
        console.log('=====================\n');

        process.exit(0);
    } catch (error) {
        logger.error('Error importing data:', error);
        console.error('Import failed:', error.message);
        process.exit(1);
    }
}

// Run import if this script is executed directly
if (require.main === module) {
    importData();
}

module.exports = { importData, trackingData, shipmentsData, ordersData };
