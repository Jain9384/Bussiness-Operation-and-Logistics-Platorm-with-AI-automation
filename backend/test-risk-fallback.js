require('dotenv').config();
const { Order, Customer, OrderItem } = require('./src/config/database');
const riskDetectionService = require('./src/services/riskDetectionService');
const logger = require('./src/utils/logger');

// Temporarily remove API keys for testing Fallback behavior
const originalMapsKey = process.env.GOOGLE_MAPS_KEY;
const originalWeatherKey = process.env.OPENWEATHER_KEY;

async function testRiskFallback() {
    try {
        console.log('Fetching an existing order...');
        const order = await Order.findOne({ include: ['items'] });
        if (!order) {
            console.log('No order found to test.');
            process.exit(1);
        }

        console.log(`\n--- TEST 1: International Delivery (Anchorage, Alaska) WITH Fallbacks Engine ---`);
        // Provide mock to force fallback path and force unknown weather
        const originalGeocode = riskDetectionService.getCoordinates;
        const originalRoute = riskDetectionService.getRouteData;
        const originalWeather = riskDetectionService.getWeather;

        riskDetectionService.getCoordinates = async () => ({ lat: 61.2181, lng: -149.9003, country: 'USA' });
        riskDetectionService.getRouteData = async () => ({
            distance: `${riskDetectionService._calculateHaversineDistance(12.9716, 77.5946, 61.2181, -149.9003).toFixed(1)} km`,
            normal_duration: 'N/A',
            traffic_duration: 'N/A',
            traffic_delay: '0 mins',
            status: 'Unknown (Fallback)'
        });
        riskDetectionService.getWeather = async () => ({ condition: 'Unknown_Fallback', temp: 'N/A', impact: 2 });

        order.shipping_address = {
            street: "123 Arctic Boulevard",
            city: "Anchorage",
            state: "Alaska",
            zip: "99501"
        };

        const result = await riskDetectionService.analyzeOrderRisk(order, order.items || []);
        console.log('Risk Assessment Result:', JSON.stringify({
            level: result.risk_level,
            score: result.risk_score,
            reason: result.reason,
            distance: result.metadata.route.distance
        }, null, 2));

        if (result && (result.risk_level === 'High' || result.risk_level === 'Critical')) {
            console.log('SUCCESS! Risk generated correctly using fallbacks and International/Distance penalties.');
        } else {
            console.log('WARNING! Expected High/Critical score for Anchorage Alaska fallback.');
        }

        process.exit(0);
    } catch (e) {
        console.error('Test failed:', e);
        process.exit(1);
    }
}

testRiskFallback();
