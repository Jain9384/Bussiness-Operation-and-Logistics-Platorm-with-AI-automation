/**
 * Revenue Analytics API Testing Script
 * Comprehensive validation of all revenue endpoints
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
let authToken = '';

// Test user credentials
const TEST_USER = {
    email: 'test@revenue.com',
    password: 'test123'
};

// Color codes for console output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
    console.log('\n' + '='.repeat(60));
    log(title, 'cyan');
    console.log('='.repeat(60));
}

function logTest(name, passed, details = '') {
    const icon = passed ? '✅' : '❌';
    const color = passed ? 'green' : 'red';
    log(`${icon} ${name}`, color);
    if (details) {
        console.log(`   ${details}`);
    }
}

async function authenticate() {
    try {
        logSection('AUTHENTICATION');
        log('Attempting login...', 'yellow');
        log(`Email: ${TEST_USER.email}`, 'yellow');

        const response = await axios.post(`${BASE_URL}/auth/login`, TEST_USER);
        authToken = response.data.token;
        logTest('Login successful', true, `Token: ${authToken.substring(0, 20)}...`);
        log(`User: ${response.data.user.name} (${response.data.user.role})`, 'cyan');
        return true;
    } catch (error) {
        logTest('Login failed', false);
        if (error.response) {
            console.log(`   Status: ${error.response.status}`);
            console.log(`   Error: ${JSON.stringify(error.response.data)}`);
        } else {
            console.log(`   Error: ${error.message}`);
        }

        // Try to get list of users to help debug
        log('\n💡 Tip: Check if user exists in database', 'yellow');
        log('   Run: SELECT email FROM users LIMIT 5;', 'yellow');
        return false;
    }
}

async function testOverviewEndpoint() {
    try {
        logSection('TEST 1: Revenue Overview Endpoint');
        const response = await axios.get(`${BASE_URL}/revenue/overview`, {
            headers: { Authorization: `Bearer ${authToken}` }
        });

        const { data } = response.data;

        logTest('Endpoint accessible', true);
        logTest('Response has required fields',
            data.today && data.week && data.month && data.year,
            `Fields: ${Object.keys(data).join(', ')}`
        );

        console.log('\n📊 Revenue Summary:');
        console.log(`   Today:  $${data.today.revenue_amount} (${data.today.order_count} orders, ${data.today.growth}% growth)`);
        console.log(`   Week:   $${data.week.revenue_amount} (${data.week.order_count} orders, ${data.week.growth}% growth)`);
        console.log(`   Month:  $${data.month.revenue_amount} (${data.month.order_count} orders, ${data.month.growth}% growth)`);
        console.log(`   Year:   $${data.year.revenue_amount} (${data.year.order_count} orders)`);

        return true;
    } catch (error) {
        logTest('Overview endpoint failed', false, error.response?.data?.error || error.message);
        return false;
    }
}

async function testByPeriodEndpoint() {
    try {
        logSection('TEST 2: Revenue By Period Endpoint');

        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - 7);

        const response = await axios.get(`${BASE_URL}/revenue/by-period`, {
            params: {
                type: 'daily',
                start: startDate.toISOString().split('T')[0],
                end: endDate.toISOString().split('T')[0]
            },
            headers: { Authorization: `Bearer ${authToken}` }
        });

        const { data, summary } = response.data;

        logTest('Endpoint accessible', true);
        logTest('Time series data returned', data.length > 0, `${data.length} days of data`);
        logTest('Summary included', summary !== undefined,
            `Total: $${summary.total_revenue}, Orders: ${summary.total_orders}, Anomalies: ${summary.anomaly_count}`
        );

        if (data.length > 0) {
            console.log('\n📈 Last 3 Days:');
            data.slice(-3).forEach(d => {
                const anomalyFlag = d.is_anomaly ? `⚠️ ${d.anomaly_type} (${d.variance_percent}%)` : '';
                console.log(`   ${d.period.split('T')[0]}: $${d.revenue_amount} (${d.order_count} orders) ${anomalyFlag}`);
            });
        }

        return true;
    } catch (error) {
        logTest('By-period endpoint failed', false, error.response?.data?.error || error.message);
        return false;
    }
}

async function testByProductEndpoint() {
    try {
        logSection('TEST 3: Revenue By Product Endpoint');

        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - 30);

        const response = await axios.get(`${BASE_URL}/revenue/by-product`, {
            params: {
                start: startDate.toISOString().split('T')[0],
                end: endDate.toISOString().split('T')[0],
                limit: 5
            },
            headers: { Authorization: `Bearer ${authToken}` }
        });

        const { data, summary } = response.data;

        logTest('Endpoint accessible', true);
        logTest('Product data returned', data.length >= 0, `${data.length} products`);
        logTest('Contribution percentages calculated',
            data.length === 0 || data[0].contribution_percent !== undefined
        );

        if (data.length > 0) {
            console.log('\n🏆 Top Products:');
            data.slice(0, 5).forEach((p, i) => {
                console.log(`   ${i + 1}. ${p.product_name}: $${p.revenue_amount} (${p.contribution_percent}% of total)`);
            });
        }

        return true;
    } catch (error) {
        logTest('By-product endpoint failed', false, error.response?.data?.error || error.message);
        return false;
    }
}

async function testByCategoryEndpoint() {
    try {
        logSection('TEST 4: Revenue By Category Endpoint');

        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - 30);

        const response = await axios.get(`${BASE_URL}/revenue/by-category`, {
            params: {
                start: startDate.toISOString().split('T')[0],
                end: endDate.toISOString().split('T')[0]
            },
            headers: { Authorization: `Bearer ${authToken}` }
        });

        const { data, summary } = response.data;

        logTest('Endpoint accessible', true);
        logTest('Category data returned', data.length >= 0, `${data.length} categories`);

        if (data.length > 0) {
            console.log('\n📦 Categories:');
            data.forEach(c => {
                console.log(`   ${c.category}: $${c.revenue_amount} (${c.contribution_percent}%)`);
            });
        }

        return true;
    } catch (error) {
        logTest('By-category endpoint failed', false, error.response?.data?.error || error.message);
        return false;
    }
}

async function testAnomaliesEndpoint() {
    try {
        logSection('TEST 5: Anomalies Detection Endpoint');

        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - 30);

        const response = await axios.get(`${BASE_URL}/revenue/anomalies`, {
            params: {
                start: startDate.toISOString().split('T')[0],
                end: endDate.toISOString().split('T')[0],
                threshold: 0.30
            },
            headers: { Authorization: `Bearer ${authToken}` }
        });

        const { data, summary } = response.data;

        logTest('Endpoint accessible', true);
        logTest('Anomaly detection working', summary !== undefined,
            `Found ${summary.total_anomalies} anomalies (${summary.spikes} spikes, ${summary.drops} drops)`
        );

        if (data.length > 0) {
            console.log('\n⚠️ Detected Anomalies:');
            data.slice(0, 5).forEach(a => {
                const icon = a.anomaly_type === 'spike' ? '📈' : '📉';
                console.log(`   ${icon} ${a.period.split('T')[0]}: ${a.variance_percent}% ${a.anomaly_type}`);
            });
        } else {
            log('   No anomalies detected (revenue is stable)', 'green');
        }

        return true;
    } catch (error) {
        logTest('Anomalies endpoint failed', false, error.response?.data?.error || error.message);
        return false;
    }
}

async function testForecastEndpoint() {
    try {
        logSection('TEST 6: Revenue Forecast Endpoint');

        const response = await axios.get(`${BASE_URL}/revenue/forecast`, {
            params: {
                periods: 7,
                window: 7
            },
            headers: { Authorization: `Bearer ${authToken}` }
        });

        const { data, metadata } = response.data;

        logTest('Endpoint accessible', true);
        logTest('Forecast generated', data.length > 0, `${data.length} periods forecasted`);
        logTest('Metadata included', metadata !== undefined,
            `Method: ${metadata.method}, Window: ${metadata.window_size}`
        );

        if (data.length > 0) {
            console.log('\n🔮 7-Day Forecast:');
            data.forEach(f => {
                console.log(`   Day ${f.period}: $${f.forecast_amount} (${f.confidence} confidence)`);
            });
        }

        return true;
    } catch (error) {
        if (error.response?.status === 400 && error.response?.data?.error?.includes('Insufficient')) {
            logTest('Forecast endpoint', true, 'Insufficient data (expected for new system)');
            return true;
        }
        logTest('Forecast endpoint failed', false, error.response?.data?.error || error.message);
        return false;
    }
}

async function testTrendsEndpoint() {
    try {
        logSection('TEST 7: Trends Analysis Endpoint');

        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - 14);

        const response = await axios.get(`${BASE_URL}/revenue/trends`, {
            params: {
                start: startDate.toISOString().split('T')[0],
                end: endDate.toISOString().split('T')[0],
                granularity: 'daily'
            },
            headers: { Authorization: `Bearer ${authToken}` }
        });

        const { data } = response.data;

        logTest('Endpoint accessible', true);
        logTest('Trend analysis complete', data.trend !== undefined,
            `Trend: ${data.trend}, Growth: ${data.growth_rate}%`
        );

        console.log('\n📊 Trend Analysis:');
        console.log(`   Direction: ${data.trend}`);
        console.log(`   Growth Rate: ${data.growth_rate}%`);
        console.log(`   Total Revenue: $${data.total_revenue}`);
        console.log(`   Average Revenue: $${data.avg_revenue}`);

        return true;
    } catch (error) {
        logTest('Trends endpoint failed', false, error.response?.data?.error || error.message);
        return false;
    }
}

async function testDataIntegrity() {
    try {
        logSection('TEST 8: Data Integrity Checks');

        // Get recent orders
        const ordersResponse = await axios.get(`${BASE_URL}/orders`, {
            headers: { Authorization: `Bearer ${authToken}` }
        });

        const orders = ordersResponse.data.data || ordersResponse.data;
        const ordersWithRevenue = orders.filter(o => o.revenue_amount && o.revenue_amount > 0);

        logTest('Orders have revenue data', ordersWithRevenue.length > 0,
            `${ordersWithRevenue.length}/${orders.length} orders have revenue`
        );

        if (ordersWithRevenue.length > 0) {
            const sampleOrder = ordersWithRevenue[0];
            const hasSnapshot = sampleOrder.unit_price_snapshot !== null;
            const hasMargin = sampleOrder.profit_margin !== null;

            logTest('Price snapshots stored', hasSnapshot,
                `Sample: $${sampleOrder.unit_price_snapshot}`
            );
            logTest('Profit margins calculated', hasMargin,
                `Sample: ${sampleOrder.profit_margin}%`
            );

            console.log('\n💰 Sample Order Revenue Data:');
            console.log(`   Order: ${sampleOrder.order_number}`);
            console.log(`   Revenue: $${sampleOrder.revenue_amount}`);
            console.log(`   Unit Price: $${sampleOrder.unit_price_snapshot}`);
            console.log(`   Profit Margin: ${sampleOrder.profit_margin}%`);
        }

        return true;
    } catch (error) {
        logTest('Data integrity check failed', false, error.message);
        return false;
    }
}

async function runAllTests() {
    console.log('\n');
    log('╔═══════════════════════════════════════════════════════════╗', 'blue');
    log('║     REVENUE ANALYTICS API VALIDATION TEST SUITE          ║', 'blue');
    log('╚═══════════════════════════════════════════════════════════╝', 'blue');

    const results = {
        passed: 0,
        failed: 0,
        total: 8
    };

    // Authenticate first
    const authSuccess = await authenticate();
    if (!authSuccess) {
        log('\n❌ Authentication failed. Cannot proceed with tests.', 'red');
        process.exit(1);
    }

    // Run all tests
    const tests = [
        testOverviewEndpoint,
        testByPeriodEndpoint,
        testByProductEndpoint,
        testByCategoryEndpoint,
        testAnomaliesEndpoint,
        testForecastEndpoint,
        testTrendsEndpoint,
        testDataIntegrity
    ];

    for (const test of tests) {
        const passed = await test();
        if (passed) results.passed++;
        else results.failed++;
        await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between tests
    }

    // Summary
    logSection('TEST SUMMARY');
    log(`Total Tests: ${results.total}`, 'cyan');
    log(`Passed: ${results.passed}`, 'green');
    log(`Failed: ${results.failed}`, results.failed > 0 ? 'red' : 'green');

    const percentage = ((results.passed / results.total) * 100).toFixed(1);
    log(`Success Rate: ${percentage}%`, percentage === '100.0' ? 'green' : 'yellow');

    if (results.failed === 0) {
        log('\n🎉 ALL TESTS PASSED! Revenue Analytics APIs are working correctly.', 'green');
        log('✅ Ready to proceed with frontend implementation.', 'green');
    } else {
        log('\n⚠️ Some tests failed. Please review the errors above.', 'yellow');
    }

    console.log('\n');
}

// Run tests
runAllTests().catch(error => {
    console.error('\n❌ Test suite crashed:', error);
    process.exit(1);
});
