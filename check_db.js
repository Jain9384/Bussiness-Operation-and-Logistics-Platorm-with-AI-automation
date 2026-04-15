const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '..', 'backend', 'database.sqlite'),
    logging: false
});

const DeliveryRisk = sequelize.define('DeliveryRisk', {
    id: { type: DataTypes.INTEGER, primaryKey: true },
    order_id: DataTypes.INTEGER,
    risk_score: DataTypes.INTEGER,
    risk_level: DataTypes.STRING,
    inventory_sensitivity: DataTypes.STRING
}, {
    tableName: 'delivery_risk_analysis',
    timestamps: false
});

async function run() {
    try {
        const risks = await DeliveryRisk.findAll({ limit: 10 });
        console.log('--- LATEST DELIVERY RISKS ---');
        console.log(JSON.stringify(risks, null, 2));

        const count = await DeliveryRisk.count();
        console.log(`Total Risk Entries: ${count}`);

        await sequelize.close();
    } catch (err) {
        console.error('Error querying DB:', err.message);
    }
}

run();
