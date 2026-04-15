const notificationService = require('./services/notificationTriggerService');

async function testEmails() {
    // CHANGE THIS TO YOUR EMAIL ADDRESS
    const testEmail = 'johnjain2002@gmail.com'; // ← Put your email here!

    console.log('📧 Starting email template tests...\n');
    console.log(`Sending test emails to: ${testEmail}\n`);

    try {
        // Test 1: Low Stock Alert
        console.log('✉️  1. Sending Low Stock Alert...');
        await notificationService.sendLowStockAlert({
            id: 'PROD-TEST-001',
            name: 'Electronic Components',
            sku: 'EC-12345',
            quantity: 12,
            reorderLevel: 50,
            location: 'Warehouse A'
        }, testEmail);
        console.log('   ✅ Low Stock Alert sent!\n');

        // Test 2: SLA Breach Alert
        console.log('✉️  2. Sending SLA Breach Alert...');
        await notificationService.sendSLABreachAlert({
            id: 'ORD-TEST-001',
            customer: { name: 'John Doe' },
            status: 'processing',
            expectedDelivery: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
        }, testEmail);
        console.log('   ✅ SLA Breach Alert sent!\n');

        // Test 3: New Purchase Order
        console.log('✉️  3. Sending New Purchase Order...');
        await notificationService.sendNewPurchaseOrder({
            vendor: { name: 'ABC Suppliers' },
            poNumber: 'PO-2024-001',
            product: { name: 'Network Cables' },
            quantity: 500,
            unitPrice: 50,
            totalAmount: 25000,
            deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
            deliveryAddress: 'Warehouse A, Main Street, Mumbai',
            notes: 'Standard packaging required. Quality inspection will be done on delivery.',
            paymentTerms: 'Net 30',
            id: 'po_test_123'
        }, testEmail);
        console.log('   ✅ New Purchase Order sent!\n');

        // Test 4: Order Delay Prediction
        console.log('✉️  4. Sending Order Delay Prediction...');
        await notificationService.sendOrderDelayPrediction({
            id: 'ORD-TEST-002',
            customer: { name: 'Jane Smith' },
            status: 'in_transit',
            expectedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
            priority: 'High',
            totalAmount: 35000
        }, {
            estimatedDelay: '4-6 hours',
            confidence: 87,
            reasons: [
                'High volume in processing queue (120+ orders)',
                'Carrier experiencing delays in Mumbai region',
                'Weather conditions affecting delivery routes'
            ],
            actions: [
                'Contact carrier to confirm current location and status',
                'Review warehouse processing time and expedite if possible',
                'Proactively notify customer about potential delay',
                'Consider alternative routing or delivery methods'
            ],
            slaRisk: 'Medium'
        }, testEmail);
        console.log('   ✅ Order Delay Prediction sent!\n');

        // Test 5: Payment Confirmation
        console.log('✉️  5. Sending Payment Confirmation...');
        await notificationService.sendPaymentConfirmation({
            vendor: { name: 'XYZ Electronics' },
            invoiceNumber: 'INV-2024-001',
            amount: 45000,
            paidDate: new Date(),
            transactionId: 'TXN-' + Date.now(),
            method: 'Bank Transfer (NEFT)',
            referenceNumber: 'REF-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            lineItems: [
                { description: 'Electronic Components (Batch A)', amount: 30000 },
                { description: 'Shipping & Handling', amount: 5000 },
                { description: 'Taxes (GST 18%)', amount: 10000 }
            ]
        }, testEmail);
        console.log('   ✅ Payment Confirmation sent!\n');

        // Test 6: Demand Forecast
        console.log('✉️  6. Sending Demand Forecast...');
        await notificationService.sendDemandForecast({
            vendor: { name: 'Tech Suppliers Ltd' },
            product: { name: 'USB Cables' },
            period: 30,
            predictedDemand: 2500,
            trend: 'increasing',
            confidence: 89,
            weeklyData: [450, 520, 580, 650],
            insights: [
                'Demand has increased by 18% compared to last month',
                'Peak demand expected during weeks 3-4',
                'Strong correlation with seasonal trends',
                'Recommend maintaining 20% buffer stock'
            ],
            recommendations: [
                'Maintain buffer stock of 500 units to handle demand spikes',
                'Review production capacity to meet forecasted demand',
                'Plan raw material procurement for next 45 days',
                'Monitor actual vs. predicted demand weekly for accuracy'
            ],
            growthRate: 18
        }, testEmail);
        console.log('   ✅ Demand Forecast sent!\n');

        // Test 7: Automation Failure
        console.log('✉️  7. Sending Automation Failure Alert...');
        await notificationService.sendAutomationFailureAlert({
            service: 'Inventory Sync Service',
            jobName: 'inventory-sync-job',
            timestamp: new Date(),
            error: 'Connection timeout: Unable to connect to external API endpoint after 3 retry attempts',
            stackTrace: `Error: Connection timeout
    at InventorySyncService.syncInventory (/app/services/inventorySync.js:45:12)
    at processTicksAndRejections (internal/process/task_queues.js:93:5)
    at async CronJob.execute (/app/jobs/inventoryCron.js:23:7)`,
            retries: 3,
            severity: 'high',
            impact: [
                'Real-time inventory updates are delayed',
                'Stock levels may be out of sync',
                'Order fulfillment could be affected'
            ],
            uptime: '99.8%',
            lastSuccess: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
        }, testEmail);
        console.log('   ✅ Automation Failure Alert sent!\n');

        console.log('═══════════════════════════════════════════════════');
        console.log('🎉 SUCCESS! All 7 test emails have been sent!');
        console.log('═══════════════════════════════════════════════════');
        console.log(`\n📬 Check your inbox: ${testEmail}`);
        console.log('\nYou should receive:');
        console.log('  1. Low Stock Alert (Orange)');
        console.log('  2. SLA Breach Alert (Red)');
        console.log('  3. New Purchase Order (Purple)');
        console.log('  4. Order Delay Prediction (Orange)');
        console.log('  5. Payment Confirmation (Green)');
        console.log('  6. Demand Forecast (Blue)');
        console.log('  7. Automation Failure (Red)\n');

    } catch (error) {
        console.error('\n❌ Error sending test emails:');
        console.error(error);
        console.log('\nTroubleshooting:');
        console.log('  1. Check your .env file has correct SMTP credentials');
        console.log('  2. Verify SMTP_USER and SMTP_PASSWORD are set');
        console.log('  3. Make sure you\'re using an app-specific password for Gmail');
    }
}

// Run the tests
testEmails().catch(console.error);
