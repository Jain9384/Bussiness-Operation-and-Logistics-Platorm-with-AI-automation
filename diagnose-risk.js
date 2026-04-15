const { Order, RiskRecord, sequelize } = require('./backend/src/models');
const { Op } = require('sequelize');

async function diagnose() {
    try {
        console.log('--- Order-Risk Diagnosis ---');

        const orderNumbers = ['ORD-2026-0031', 'ORD-2026-0030', 'VERIFY-1771596322724', 'VERIFY-1771596293020'];

        const orders = await Order.findAll({
            where: { order_number: orderNumbers }
        });

        console.log(`Found ${orders.length} orders from the target list.`);

        for (const order of orders) {
            const risks = await RiskRecord.findAll({
                where: {
                    reference_id: order.order_id,
                    reference_type: 'order'
                }
            });

            console.log(`- Order: ${order.order_number} (ID: ${order.order_id})`);
            console.log(`  Order Risk Score: ${order.risk_score}`);
            console.log(`  Risks persisted in RiskRecord: ${risks.length}`);

            risks.forEach(r => {
                console.log(`    * Risk ID: ${r.risk_id}, Type: ${r.risk_type}, Score: ${r.normalized_score}, Status: ${r.status}`);
            });
        }

        // Also check if there are ANY high_risk_order types
        const allHighRisk = await RiskRecord.findAll({
            where: { risk_type: 'high_risk_order' }
        });
        console.log(`\nTotal 'high_risk_order' records in DB: ${allHighRisk.length}`);

    } catch (err) {
        console.error('Diagnosis failed:', err);
    } finally {
        process.exit();
    }
}

diagnose();
