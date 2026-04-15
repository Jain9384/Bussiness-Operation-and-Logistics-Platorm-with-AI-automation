// Test all 5 order lifecycle emails
const notificationService = require('./src/services/notificationTriggerService');

const testEmail = 'johnjain2002@gmail.com';

const testOrder = {
    id: 'TEST-ORDER-12345',
    customer: { name: 'Test Customer' },
    createdAt: new Date(),
    confirmedDate: new Date(),
    packedDate: new Date(),
    expectedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    deliveryAddress: '123 Test Street, Apartment 4B, Mumbai, Maharashtra 400001, India',
    items: [
        { name: 'Wireless Bluetooth Mouse', quantity: 2, price: 599 },
        { name: 'USB-C to USB-A Cable (2m)', quantity: 3, price: 149 },
        { name: 'Adjustable Laptop Stand', quantity: 1, price: 1499 }
    ],
    totalAmount: 2644,
    trackingNumber: 'TRACK1234567890',
    carrier: 'Blue Dart Express',
    trackingUrl: 'https://www.bluedart.com/tracking?id=TRACK1234567890',
    deliveredDate: new Date(),
    deliveredTo: 'Test Customer'
};

async function testAllEmails() {
    console.log('╔═══════════════════════════════════════════════════════╗');
    console.log('║  Testing Complete Order Lifecycle Email Notifications  ║');
    console.log('╚═══════════════════════════════════════════════════════╝\n');
    console.log(`📧 All emails will be sent to: ${testEmail}\n`);

    try {
        // Email 1: Order Created
        console.log('1️⃣  Sending "Order Created" email...');
        await notificationService.sendOrderCreatedEmail(testOrder, testEmail);
        console.log('   ✅ Order Created email sent! (Green theme)\n');

        // Email 2: Order Confirmed
        console.log('2️⃣  Sending "Order Confirmed" email...');
        await notificationService.sendOrderConfirmedEmail(testOrder, testEmail);
        console.log('   ✅ Order Confirmed email sent! (Purple theme)\n');

        // Email 3: Order Packed
        console.log('3️⃣  Sending "Order Packed" email...');
        await notificationService.sendOrderPackedEmail(testOrder, testEmail);
        console.log('   ✅ Order Packed email sent! (Pink theme)\n');

        // Email 4: Order Shipped
        console.log('4️⃣  Sending "Order Shipped" email...');
        await notificationService.sendOrderShippedEmail(testOrder, testEmail);
        console.log('   ✅ Order Shipped email sent! (Blue theme)\n');

        // Email 5: Order Delivered
        console.log('5️⃣  Sending "Order Delivered" email...');
        await notificationService.sendOrderDeliveredEmail(testOrder, testEmail);
        console.log('   ✅ Order Delivered email sent! (Celebration theme)\n');

        console.log('═══════════════════════════════════════════════════════');
        console.log('🎉 SUCCESS! All 5 order lifecycle emails sent!');
        console.log('═══════════════════════════════════════════════════════\n');
        console.log(`📬 CHECK YOUR INBOX: ${testEmail}\n`);
        console.log('You should have received:');
        console.log('  1. ✉️  Order Confirmed (Green header)');
        console.log('  2. ✓  Order Confirmed (Purple header)');
        console.log('  3. 📦 Order Packed (Pink header)');
        console.log('  4. 🚚 Order Shipped (Blue header with tracking)');
        console.log('  5. 🎉 Order Delivered (Green celebration)\n');

    } catch (error) {
        console.error('\n❌ ERROR sending emails:');
        console.error(error.message);
        console.error('\nPlease ensure:');
        console.error('  1. Backend server is running');
        console.error('  2. SMTP credentials are correct in .env');
        console.error('  3. All email templates exist in src/templates/emails/\n');
    }
}

testAllEmails();
