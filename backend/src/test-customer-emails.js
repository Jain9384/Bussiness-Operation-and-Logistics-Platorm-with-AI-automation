const notificationService = require('./services/notificationTriggerService');

async function testCustomerEmails() {
    const testEmail = 'johnjain2002@gmail.com'; // Your test email

    console.log('📧 Testing CUSTOMER order notifications...\n');
    console.log(`Emails will be sent to: ${testEmail}\n`);

    try {
        // Test 1: Order Created/Confirmed
        console.log('1. ✉️  Sending Order Created (Confirmation) Email...');
        await notificationService.sendOrderCreatedEmail({
            id: 'ORD-12345',
            customer: { name: 'John Doe' },
            createdAt: new Date(),
            expectedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days
            deliveryAddress: '123 Main Street, Apartment 4B, Mumbai, Maharashtra 400001, India',
            totalAmount: 3500,
            items: [
                { name: 'Wireless Mouse', quantity: 2, price: 500 },
                { name: 'USB-C Cable (2 meter)', quantity: 5, price: 100 },
                { name: 'Adjustable Laptop Stand', quantity: 1, price: 2000 }
            ]
        }, testEmail);
        console.log('   ✅ Sent!\n');

        // Test 2: Order Shipped
        console.log('2. ✉️  Sending Order Shipped Email...');
        await notificationService.sendOrderShippedEmail({
            id: 'ORD-12345',
            customer: { name: 'John Doe' },
            trackingNumber: 'TRK1234567890',
            carrier: 'Blue Dart Express',
            shippedDate: new Date(),
            expectedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days
            trackingUrl: 'https://www.bluedart.com/tracking?tracking=TRK1234567890',
            deliveryAddress: '123 Main Street, Apartment 4B, Mumbai, Maharashtra 400001, India',
            items: [
                { name: 'Wireless Mouse', quantity: 2 },
                { name: 'USB-C Cable (2 meter)', quantity: 5 },
                { name: 'Adjustable Laptop Stand', quantity: 1 }
            ]
        }, testEmail);
        console.log('   ✅ Sent!\n');

        // Test 3: Order Delivered
        console.log('3. ✉️  Sending Order Delivered Email...');
        await notificationService.sendOrderDeliveredEmail({
            id: 'ORD-12345',
            customer: { name: 'John Doe' },
            deliveredDate: new Date(),
            deliveredTo: 'John Doe',
            totalAmount: 3500,
            items: [
                { name: 'Wireless Mouse', quantity: 2 },
                { name: 'USB-C Cable (2 meter)', quantity: 5 },
                { name: 'Adjustable Laptop Stand', quantity: 1 }
            ]
        }, testEmail);
        console.log('   ✅ Sent!\n');

        console.log('═══════════════════════════════════════════════════');
        console.log('🎉 SUCCESS! All 3 customer emails sent!');
        console.log('═══════════════════════════════════════════════════');
        console.log(`\n📬 Check your inbox: ${testEmail}`);
        console.log('\nYou should receive:');
        console.log('  1. ✓ Order Confirmed (Green theme)');
        console.log('  2. 🚚 Order Shipped (Blue theme with tracking)');
        console.log('  3. 🎉 Order Delivered (Green with review request)\n');
        console.log('If you don\'t receive emails, make sure your backend server is restarted!\n');

    } catch (error) {
        console.error('\n❌ Error sending test emails:');
        console.error(error);
        console.log('\n🔧 Troubleshooting:');
        console.log('  1. Make sure backend server is RESTARTED (to load .env changes)');
        console.log('  2. Check SMTP credentials in backend/.env');
        console.log('  3. Verify SMTP_PASSWORD has no spaces');
        console.log('  4. Check if email service shows "SMTP Connection verified"\n');
    }
}

// Run the tests
testCustomerEmails().catch(console.error);
