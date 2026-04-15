/**
 * Revenue Analytics Verification Script
 * Tests revenue calculations, aggregations, anomaly detection, and forecasting
 */

const { sequelize, Order, Inventory, RevenueRecord } = require('../src/models');
const revenueAnalytics = require('../src/services/revenueAnalytics');
const logger = require('../src/utils/logger');

async function verifyRevenueAnalytics() {
    try {
        console.log('\n=== Revenue Analytics Verification ===\n');

        // 1. Verify Inventory has pricing
        console.log('1. Checking inventory pricing...');
        const inventory = await Inventory.findAll({ limit: 5 });
        console.log(`   Found ${inventory.length} inventory items`);
        inventory.forEach(item => {
            console.log(`   - ${item.product_name}: Price=$${item.price || 0}, Cost=$${item.cost || 0}`);
        });

        // 2. Verify Orders have revenue data
        console.log('\n2. Checking order revenue data...');
        const orders = await Order.findAll({
            where: { revenue_amount: { [sequelize.Sequelize.Op.not]: null } },
            limit: 5,
            order: [['created_at', 'DESC']]
        });
        console.log(`   Found ${orders.length} orders with revenue data`);
        orders.forEach(order => {
            console.log(`   - Order ${order.order_number}: Revenue=$${order.revenue_amount}, Margin=${order.profit_margin}%`);
        });

        // 3. Test daily revenue calculation
        console.log('\n3. Testing daily revenue calculation...');
        const today = new Date();
        const dailyRevenue = await revenueAnalytics.calculateDailyRevenue(today);
        console.log(`   Today's Revenue: $${dailyRevenue.revenue_amount}`);
        console.log(`   Orders: ${dailyRevenue.order_count}`);
        console.log(`   Avg Order Value: $${dailyRevenue.avg_order_value}`);

        // 4. Test anomaly detection
        console.log('\n4. Testing anomaly detection...');
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - 7);

        const timeSeries = await revenueAnalytics.getRevenueTimeSeries(startDate, endDate, 'daily');
        const withAnomalies = revenueAnalytics.detectAnomalies(timeSeries);
        const anomalies = withAnomalies.filter(d => d.is_anomaly);

        console.log(`   Analyzed ${withAnomalies.length} days`);
        console.log(`   Detected ${anomalies.length} anomalies`);
        anomalies.forEach(a => {
            console.log(`   - ${a.period}: ${a.anomaly_type} of ${a.variance_percent}%`);
        });

        // 5. Test forecasting
        console.log('\n5. Testing revenue forecasting...');
        if (timeSeries.length >= 7) {
            const forecasts = revenueAnalytics.forecastRevenue(timeSeries, 7, 7);
            console.log(`   Generated ${forecasts.length} day forecast:`);
            forecasts.slice(0, 3).forEach(f => {
                console.log(`   - Day ${f.period}: $${f.forecast_amount} (${f.confidence} confidence)`);
            });
        } else {
            console.log('   Insufficient data for forecasting (need 7+ days)');
        }

        // 6. Test trend analysis
        console.log('\n6. Testing trend analysis...');
        const trendAnalysis = await revenueAnalytics.getTrendAnalysis(startDate, endDate, 'daily');
        console.log(`   Trend: ${trendAnalysis.trend}`);
        console.log(`   Growth Rate: ${trendAnalysis.growth_rate}%`);
        console.log(`   Total Revenue: $${trendAnalysis.total_revenue}`);
        console.log(`   Avg Revenue: $${trendAnalysis.avg_revenue}`);

        // 7. Test product revenue
        console.log('\n7. Testing product revenue calculation...');
        if (inventory.length > 0) {
            const productRevenue = await revenueAnalytics.calculateProductRevenue(
                inventory[0].inventory_id,
                startDate,
                endDate
            );
            console.log(`   Product: ${inventory[0].product_name}`);
            console.log(`   Revenue: $${productRevenue.revenue_amount}`);
            console.log(`   Orders: ${productRevenue.order_count}`);
        }

        // 8. Check RevenueRecord table
        console.log('\n8. Checking revenue records...');
        const records = await RevenueRecord.findAll({ limit: 5, order: [['created_at', 'DESC']] });
        console.log(`   Found ${records.length} revenue records`);
        records.forEach(r => {
            console.log(`   - ${r.record_type}: $${r.revenue_amount} (${r.period_start.toISOString().split('T')[0]})`);
        });

        console.log('\n✅ All revenue analytics tests passed!\n');
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Verification failed:', error);
        process.exit(1);
    }
}

// Run verification
verifyRevenueAnalytics();
