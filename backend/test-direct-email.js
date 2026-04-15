// Direct test of email service - bypasses API and database
const notificationService = require('./src/services/notificationTriggerService');

async function testDirectEmail() {
    console.log('📧 Direct Email Service Test\n');
    console.log('Testing email delivery with SMTP...\n');

    try {
        const testEmail = 'johnjain2002@gmail.com';

        console.log('1️⃣  Sending Order Created Email...');
        await notificationService.sendOrderCreatedEmail({
            id: 'TEST-ORDER-123',
            customer: { name: 'John Doe' },
            createdAt: new Date(),
            expectedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
            deliveryAddress: '456 Customer Ave, Apt 4B, Mumbai 400001',
            totalAmount: 2500,
            items: [
                { name: 'Wireless Mouse', quantity: 2, price: 500 },
                { name: 'USB-C Cable', quantity: 3, price: 100 },
                { name: 'Laptop Stand', quantity: 1, price: 1200 }
            ]
        }, testEmail);
        console.log('   ✅ Order Created email sent!\n');

        console.log('2️⃣  Sending Order Shipped Email...');
        await notificationService.sendOrderShippedEmail({
            id: 'TEST-ORDER-123',
            customer: { name: 'John Doe' },
            trackingNumber: 'TRACK123456789',
            carrier: 'Blue Dart Express',
            shippedDate: new Date(),
            expectedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
            trackingUrl: 'https://www.bluedart.com/tracking',
            deliveryAddress: '456 Customer Ave, Apt 4B, Mumbai 400001',
            items: [
                { name: 'Wireless Mouse', quantity: 2 },
                { name: 'USB-C Cable', quantity: 3 },
                { name: 'Laptop Stand', quantity: 1 }
            ]
        }, testEmail);
        console.log('   ✅ Order Shipped email sent!\n');

        console.log('3️⃣  Sending Order Delivered Email...');
        await notificationService.sendOrderDeliveredEmail({
            id: 'TEST-ORDER-123',
            customer: { name: 'John Doe' },
            deliveredDate: new Date(),
            deliveredTo: 'John Doe',
            totalAmount: 2500,
            items: [
                { name: 'Wireless Mouse', quantity: 2 },
                { name: 'USB-C Cable', quantity: 3 },
                { name: 'Laptop Stand', quantity: 1 }
            ]
        }, testEmail);
        console.log('   ✅ Order Delivered email sent!\n');

        console.log('═══════════════════════════════════════════════════');
        console.log('✅ SUCCESS! All 3 emails sent successfully!');
        console.log('═══════════════════════════════════════════════════\n');
        console.log(`📬 CHECK YOUR INBOX: ${testEmail}`);
        console.log('\nYou should receive:');
        console.log('  1. ✉️  Order Confirmed (Green header)');
        console.log('  2. 📦 Order Shipped (Blue header with tracking)');
        console.log('  3. 🎉 Order Delivered (Green header with review request)\n');

    } catch (error) {
        console.error('\n❌ ERROR sending emails:');
        console.error(error.message);
        console.error('\nIf you see SMTP errors, check:');
        console.error('  1. SMTP credentials in .env are correct');
        console.error('  2. Gmail app password is valid');
        console.error('  3. Backend server was restarted after .env changes\n');
    }
}

testDirectEmail();
