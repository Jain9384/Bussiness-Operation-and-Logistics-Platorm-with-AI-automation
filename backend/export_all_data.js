const fs = require('fs');
const path = require('path');
const { sequelize } = require('./src/config/database');
const Inventory = require('./src/models/Inventory');
const Order = require('./src/models/Order');
const Employee = require('./src/models/Employee');
const Risk = require('./src/models/Risk');
const DailySummary = require('./src/models/DailySummary');
const Shipment = require('./src/models/Shipment');
const AuditLog = require('./src/models/AuditLog');

async function exportToCsv() {
    try {
        console.log('Connecting to database...');
        await sequelize.authenticate();

        console.log('Fetching data using Sequelize models...');

        const csvHeader = 'Entity Type,ID,Primary Info,Details,Value/Status,Date\n';
        let csvContent = csvHeader;

        // 1. INVENTORY
        const inventories = await Inventory.findAll({ raw: true });
        inventories.forEach(r => {
            csvContent += `"Inventory",${r.inventory_id},"${r.product_name || ''}","SKU: ${r.sku || ''}", "Stock: ${r.current_stock || 0} - ${r.status || ''}","${r.created_at || ''}"\n`;
        });

        // 2. ORDERS
        const orders = await Order.findAll({ raw: true });
        orders.forEach(r => {
            csvContent += `"Order",${r.order_id},"${r.order_number || ''}","Status: ${r.status || ''}","Total: ${r.total_amount || 0}","${r.created_at || ''}"\n`;
        });

        // 3. EMPLOYEES
        const employees = await Employee.findAll({ raw: true });
        employees.forEach(r => {
            csvContent += `"Employee",${r.employee_id},"${r.first_name || ''} ${r.last_name || ''}","Dept: ${r.department || ''}","${r.role || ''} - ${r.employment_status || ''}","${r.joined_date || ''}"\n`;
        });

        // 4. RISKS
        const risks = await Risk.findAll({ raw: true });
        risks.forEach(r => {
            csvContent += `"Risk",${r.risk_id},"${r.risk_type || ''}","${(r.description || '').replace(/"/g, '""')}","Score: ${r.risk_score || ''} - ${r.status || ''}","${r.created_at || ''}"\n`;
        });

        // 5. SHIPMENTS
        const shipments = await Shipment.findAll({ raw: true });
        shipments.forEach(r => {
            csvContent += `"Shipment",${r.shipment_id},"${r.tracking_number || ''}","From: ${r.origin || ''} To: ${r.destination || ''}","${r.current_status || ''}","${r.created_at || ''}"\n`;
        });

        // 6. ANALYTICS (Daily Summaries)
        const analytics = await DailySummary.findAll({ raw: true });
        analytics.forEach(r => {
            csvContent += `"Analytics",${r.id},"${r.summary_date || ''}","Orders: ${r.total_orders || 0} - Risks: ${r.active_risks || 0}","Revenue: ${r.total_revenue || 0}","${r.created_at || ''}"\n`;
        });

        // 7. AUDIT LOGS
        const audits = await AuditLog.findAll({ raw: true, limit: 1000 });
        audits.forEach(r => {
            csvContent += `"AuditLog",${r.id},"${r.action || ''}","Entity: ${r.entity_type || ''} (ID: ${r.entity_id || ''})","Recorded","${r.created_at || ''}"\n`;
        });

        const outputPath = path.join(__dirname, 'application_data_export.csv');
        fs.writeFileSync(outputPath, csvContent, 'utf8');

        console.log(`\nSUCCESS: Exported all requested application data to:`);
        console.log(outputPath);

        process.exit(0);
    } catch (error) {
        console.error('Error during export:', error);
        process.exit(1);
    }
}

exportToCsv();
