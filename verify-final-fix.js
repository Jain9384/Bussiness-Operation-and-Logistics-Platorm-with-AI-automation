const axios = require('axios');
const jwt = require('jsonwebtoken');

const API_URL = 'http://localhost:5001/api';
const JWT_SECRET = 'your-jwt-secret-key';

const token = jwt.sign({ uid: 1, role: 'admin' }, JWT_SECRET);

async function verifyFixes() {
    try {
        console.log('--- Verifying Risk Visibility Fixes ---');

        // 1. Create a "High Value" risk order
        const highValueOrder = {
            customer_name: "Fix Verification User",
            customer_email: "verify-fix@example.com",
            items: [
                {
                    product_id: 1,
                    product_name: "Test Laptop",
                    quantity: 1,
                    unit_price: 15000 // > 10,000 adds 2 points.
                }
            ],
            notes: "Verifying that score 2.0 risks now appear."
        };

        console.log('Creating order with expected risk score 2.0...');
        const createRes = await axios.post(`${API_URL}/orders/lifecycle`, highValueOrder, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const order = createRes.data.data;
        console.log(`Order Created: ${order.order_number}, Score: ${order.risk_score}`);

        // 2. Trigger Manual Scan (Fallback)
        console.log('Triggering manual risk scan...');
        await axios.post(`${API_URL}/risks/scan`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });

        // Wait for persistence
        console.log('Waiting 3 seconds...');
        await new Promise(r => setTimeout(r, 3000));

        // 2. Check Dashboard Summary
        console.log('Checking Dashboard Summary...');
        const summaryRes = await axios.get(`${API_URL}/risks/dashboard`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Dashboard Breakdown:', summaryRes.data.data.risk_breakdown);

        if (summaryRes.data.data.risk_breakdown.high_risk_orders > 0) {
            console.log('✅ SUCCESS: High Risk Orders are now included in summary!');
        } else {
            console.log('❌ FAILURE: High Risk Orders missing from summary.');
        }

        // 3. Confirm RiskRecord exists via API
        const risksRes = await axios.get(`${API_URL}/risks/current?risk_type=high_risk_order`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const latestRisk = risksRes.data.data.find(r => r.reference_id === order.order_id);

        if (latestRisk) {
            console.log(`✅ SUCCESS: RiskRecord found via API for order score ${order.risk_score}`);
        } else {
            console.log('❌ FAILURE: No RiskRecord found in API results for the new order.');
        }

    } catch (err) {
        console.error('Verification failed:', err.response?.data || err.message);
    } finally {
        process.exit();
    }
}

verifyFixes();
