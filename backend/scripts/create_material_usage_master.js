const { sequelize } = require('../src/config/database');
const { DataTypes } = require('sequelize');

const MaterialUsageMaster = sequelize.define('MaterialUsageMaster', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    material_name: { type: DataTypes.STRING, allowNull: false },
    sku: { type: DataTypes.STRING, allowNull: false },
    usage_per_sqft: { type: DataTypes.DECIMAL(10, 4), allowNull: false },
    unit: { type: DataTypes.STRING, allowNull: false }
}, {
    tableName: 'material_usage_master',
    timestamps: false
});

async function createTable() {
    try {
        await sequelize.authenticate();
        await MaterialUsageMaster.sync({ force: true });
        
        await MaterialUsageMaster.bulkCreate([
            { material_name: 'Cement', sku: 'CEM-001', usage_per_sqft: 0.4, unit: 'bags' },
            { material_name: 'Steel', sku: 'STL-001', usage_per_sqft: 4.0, unit: 'kg' },
            { material_name: 'Bricks', sku: 'BRK-001', usage_per_sqft: 8.0, unit: 'pieces' },
            { material_name: 'Sand', sku: 'SND-001', usage_per_sqft: 1.8, unit: 'cft' },
            { material_name: 'Gravel', sku: 'AGG-001', usage_per_sqft: 1.35, unit: 'cft' }
        ]);
        console.log('Successfully created and seeded material_usage_master');
        process.exit(0);
    } catch (error) {
        console.error('Failed to create material_usage_master:', error);
        process.exit(1);
    }
}

createTable();
