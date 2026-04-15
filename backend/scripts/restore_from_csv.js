const fs = require('fs');
const path = require('path');
const { Sequelize, DataTypes } = require('sequelize');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const sequelize = new Sequelize(
    process.env.DB_NAME || 'logistics_platform',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || 'postgres',
    {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        dialect: 'postgres',
        logging: false
    }
);

// Define ONLY needed models with EXACT schema alignment
const Inventory = sequelize.define('Inventory', {
    inventory_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    product_name: { type: DataTypes.STRING, allowNull: false },
    sku: { type: DataTypes.STRING, allowNull: false, unique: true },
    location: { type: DataTypes.STRING, allowNull: false },
    current_stock: { type: DataTypes.INTEGER, defaultValue: 0, allowNull: false },
    available_quantity: { type: DataTypes.INTEGER, defaultValue: 0, allowNull: false },
    reserved_quantity: { type: DataTypes.INTEGER, defaultValue: 0, allowNull: false },
    reorder_threshold: { type: DataTypes.INTEGER, defaultValue: 10, allowNull: false },
    auto_reorder_enabled: { type: DataTypes.BOOLEAN, defaultValue: false, allowNull: false },
    status: { type: DataTypes.STRING, defaultValue: 'In Stock' }
}, { tableName: 'inventory', timestamps: true, underscored: true });

const Order = sequelize.define('Order', {
    order_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    order_number: { type: DataTypes.STRING, allowNull: false, unique: true },
    customer_id: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.STRING, defaultValue: 'created' },
    total_amount: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0.00, allowNull: false },
    shipping_address: { type: DataTypes.JSONB, allowNull: false },
    order_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'orders', timestamps: true, underscored: true });

const Employee = sequelize.define('Employee', {
    employee_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    employee_code: { type: DataTypes.STRING, allowNull: false, unique: true },
    first_name: { type: DataTypes.STRING, allowNull: false },
    last_name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    department: { type: DataTypes.STRING },
    status: { type: DataTypes.STRING, defaultValue: 'active' }
}, { tableName: 'employees', timestamps: true, underscored: true });

const Risk = sequelize.define('Risk', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    risk_type: { type: DataTypes.STRING, allowNull: false },
    risk_level: { type: DataTypes.STRING, allowNull: false },
    risk_score: { type: DataTypes.DECIMAL(3, 1), allowNull: false },
    reason: { type: DataTypes.TEXT, allowNull: false }
}, { tableName: 'risks', timestamps: true, underscored: true });

async function restoreData() {
    const csvPath = path.join(__dirname, '../application_data_export.csv');
    if (!fs.existsSync(csvPath)) {
        console.error('CSV file not found at:', csvPath);
        process.exit(1);
    }

    const content = fs.readFileSync(csvPath, 'utf8');
    const lines = content.split('\n').filter(line => line.trim() !== '');

    console.log(`Processing ${lines.length - 1} records...`);

    const stats = { inventory: 0, order: 0, employee: 0, risk: 0, errors: 0 };

    for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        const parts = [];
        let current = '';
        let inQuotes = false;
        for (let char of line) {
            if (char === '"') inQuotes = !inQuotes;
            else if (char === ',' && !inQuotes) { parts.push(current.trim()); current = ''; }
            else { current += char; }
        }
        parts.push(current.trim());

        // entity_type,id,primary_info,details,value_or_status,date
        const [entityType, csvId, primaryInfo, details, valueStatus, date] = parts;

        try {
            if (entityType === 'Inventory') {
                const skuMatch = details.match(/SKU:\s*([^\s,]+)/);
                const stockMatch = valueStatus.match(/Stock:\s*(\d+)/);
                const statusMatch = valueStatus.match(/-\s*(.*)$/);
                const sku = skuMatch ? skuMatch[1] : `SKU-${csvId}`;

                await Inventory.upsert({
                    product_name: primaryInfo,
                    sku: sku,
                    location: 'Warehouse A',
                    current_stock: stockMatch ? parseInt(stockMatch[1]) : 0,
                    available_quantity: stockMatch ? parseInt(stockMatch[1]) : 0,
                    reserved_quantity: 0,
                    reorder_threshold: 10,
                    auto_reorder_enabled: false,
                    status: statusMatch ? statusMatch[1].trim() : 'In Stock'
                });
                stats.inventory++;
            } else if (entityType === 'Order') {
                const statusMatch = details.match(/Status:\s*(.*)$/);
                const totalMatch = valueStatus.match(/Total:\s*([\d.]+)/);

                await Order.upsert({
                    order_number: primaryInfo,
                    customer_id: 1, // Dummy customer
                    status: statusMatch ? statusMatch[1].trim().toLowerCase() : 'created',
                    total_amount: totalMatch ? parseFloat(totalMatch[1]) : 0,
                    shipping_address: { city: 'Restored', state: 'Restored', zip: '00000', street: 'Restored' },
                    order_date: new Date(date) || new Date()
                });
                stats.order++;
            } else if (entityType === 'Employee') {
                const nameParts = primaryInfo.split(' ');
                const firstName = nameParts[0] || 'Restored';
                const lastName = nameParts.slice(1).join(' ') || 'Employee';
                const deptMatch = details.match(/Dept:\s*(.*)$/);

                await Employee.upsert({
                    employee_code: `EMP-${csvId}`,
                    first_name: firstName,
                    last_name: lastName,
                    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${csvId}@example.com`,
                    department: deptMatch ? deptMatch[1].trim() : 'General',
                    status: 'active'
                });
                stats.employee++;
            } else if (entityType === 'Risk') {
                const scoreMatch = valueStatus.match(/Score:\s*([\d.]+)/);
                const score = scoreMatch ? parseFloat(scoreMatch[1]) : 5.0;

                await Risk.create({
                    risk_type: 'Manual',
                    risk_level: score > 7 ? 'high' : 'medium',
                    risk_score: score,
                    reason: primaryInfo + ' - ' + details
                });
                stats.risk++;
            }
        } catch (err) {
            console.error(`Line ${i} (${entityType}) failed:`, err.message);
            stats.errors++;
        }
    }

    console.log('Restoration Summary:');
    console.log(JSON.stringify(stats, null, 2));
}

sequelize.authenticate()
    .then(() => restoreData())
    .catch(err => {
        console.error('DB Connection failed:', err.message);
        process.exit(1);
    });
