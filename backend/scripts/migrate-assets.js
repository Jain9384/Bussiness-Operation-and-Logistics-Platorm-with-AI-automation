const axios = require('axios');

const API_URL = 'http://localhost:5002/api/inventory/ledger/bulk';

const productTemplates = [
    { name: 'X-100 Drone Battery', sku_prefix: 'DRN-BT-X', unit: 'Units', price_range: [250, 450], threshold: 15 },
    { name: 'NV-G1 Autopilot Chip', sku_prefix: 'CHP-NV-G', unit: 'Units', price_range: [1200, 1500], threshold: 5 },
    { name: 'Logistics Scanner V2', sku_prefix: 'SCN-V2-', unit: 'Units', price_range: [85, 120], threshold: 25 },
    { name: 'Heavy Duty Propeller Set', sku_prefix: 'PRP-HD-', unit: 'Sets', price_range: [45, 75], threshold: 30 },
    { name: 'Smart Storage Bin', sku_prefix: 'BIN-ST-', unit: 'Boxes', price_range: [12, 18], threshold: 50 },
    { name: 'Asset Tracker Beacon', sku_prefix: 'BCN-AT-', unit: 'Units', price_range: [22, 35], threshold: 40 },
    { name: 'Thermal Imaging Sensor', sku_prefix: 'SNS-THM', unit: 'Units', price_range: [450, 600], threshold: 8 },
    { name: 'Carbon Fiber Frame Kit', sku_prefix: 'FRM-CF-', unit: 'Units', price_range: [180, 240], threshold: 12 },
    { name: 'High-Torque Motor M4', sku_prefix: 'MTR-M4-', unit: 'Units', price_range: [65, 95], threshold: 20 },
    { name: 'Signal Range Extender', sku_prefix: 'SIG-EXT', unit: 'Units', price_range: [110, 160], threshold: 10 }
];

const locations = ['Warehouse-A', 'Warehouse-B', 'Central-Hub', 'Deployment-Zone-1', 'Regional-Office-South'];

function generateItems(count) {
    const items = [];
    for (let i = 1; i <= count; i++) {
        const template = productTemplates[i % productTemplates.length];
        const location = locations[i % locations.length];
        const quantity = Math.floor(Math.random() * 150) + 1; // 1 to 150
        const price = (Math.random() * (template.price_range[1] - template.price_range[0]) + template.price_range[0]).toFixed(2);

        items.push({
            asset_name: `${template.name} #${Math.ceil(i / 10)}`,
            sku: `${template.sku_prefix}${i.toString().padStart(3, '0')}`,
            location: location,
            quantity: quantity,
            unit: template.unit,
            price: parseFloat(price),
            threshold: template.threshold
        });
    }
    return items;
}

async function migrate() {
    try {
        const items = generateItems(60);
        console.log(`Generating 60 items for migration...`);
        const response = await axios.post(API_URL, { items });
        console.log('Migration Response:', response.data.message);
        console.log('Sample Item SKU:', items[0].sku);
        console.log('✅ Migration complete!');
    } catch (error) {
        if (error.response) {
            console.error('Migration failed (Server Error):', error.response.data.message);
            console.error('Details:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Migration failed (Network/Other):', error.message);
        }
    }
}

migrate();
