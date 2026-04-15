require('dotenv').config();
const { sequelize } = require('../src/config/database');
const { User, Order, Event } = require('../src/models');
const { v4: uuidv4 } = require('uuid');

const users = [
    {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password123',
        role: 'admin'
    },
    {
        name: 'Manager User',
        email: 'manager@example.com',
        password: 'password123',
        role: 'manager'
    },
    {
        name: 'Driver User',
        email: 'driver@example.com',
        password: 'password123',
        role: 'driver'
    },
    {
        name: 'Standard User',
        email: 'user@example.com',
        password: 'password123',
        role: 'user'
    },
    {
        name: 'Warehouse Operator',
        email: 'warehouse@example.com',
        password: 'password123',
        role: 'manager'
    },
    {
        name: 'Support Agent',
        email: 'support@example.com',
        password: 'password123',
        role: 'admin'
    },
    {
        name: 'Customer',
        email: 'customer@example.com',
        password: 'password123',
        role: 'user'
    }
];

const shippingMethods = ['Standard', 'Express', 'Overnight'];
const statuses = ['pending', 'processing', 'in_transit', 'delivered', 'cancelled'];
const countries = ['USA', 'Canada', 'UK', 'Germany', 'Australia'];

function getRandomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomDate(start, end) {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function seed() {
    try {
        console.log('Connecting to database...');
        await sequelize.authenticate();
        console.log('Connected.');

        // Sync database (careful with force: true in prod, but fine here to reset)
        console.log('Syncing database...');
        await sequelize.sync({ force: true });
        console.log('Database synced.');

        const createdUsers = [];

        // Seed Users
        console.log('Seeding users...');
        for (const user of users) {
            user.full_name = user.name || 'Test User';
            user.password_hash = user.password || 'hashedpassword';
            const created = await User.create(user);
            createdUsers.push(created);
            console.log(`Created user: ${user.email}`);
        }

        // Seed Orders
        console.log('Seeding orders...');
        const now = new Date();
        const past = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days ago

        for (const user of createdUsers) {
            // Create 5-10 orders per user
            const orderCount = Math.floor(Math.random() * 6) + 5;

            for (let i = 0; i < orderCount; i++) {
                const status = getRandomItem(statuses);
                const orderDate = getRandomDate(past, now);

                const order = await Order.create({
                    customerId: user.id,
                    status: status,
                    totalAmount: (Math.random() * 500 + 50).toFixed(2),
                    currency: 'USD',
                    shippingAddress: {
                        street: `${Math.floor(Math.random() * 1000)} Main St`,
                        city: 'New York',
                        country: getRandomItem(countries),
                        postalCode: '10001'
                    },
                    billingAddress: {
                        street: `${Math.floor(Math.random() * 1000)} Main St`,
                        city: 'New York',
                        country: 'USA',
                        postalCode: '10001'
                    },
                    items: [
                        { productId: uuidv4(), quantity: Math.floor(Math.random() * 3) + 1, price: 50 }
                    ],
                    shippingMethod: getRandomItem(shippingMethods),
                    trackingNumber: `TRK${Date.now()}${Math.floor(Math.random() * 1000)}`,
                    estimatedDelivery: new Date(orderDate.getTime() + 5 * 24 * 60 * 60 * 1000), // +5 days
                    createdAt: orderDate,
                    updatedAt: orderDate
                });

                // Seed Events for this order
                const eventSources = ['System', 'Warehouse Scanner', 'Driver App', 'Customer Portal', 'Support Agent'];
                const eventTypes = ['order_created', 'payment_received', 'shipment_dispatched', 'shipment_delivered', 'order_status_changed'];

                const eventCount = Math.floor(Math.random() * 5) + 3; // 3-8 events per order

                for (let j = 0; j < eventCount; j++) {
                    const eventSource = getRandomItem(eventSources);
                    const eventType = getRandomItem(eventTypes);

                    await Event.create({
                        type: eventType,
                        title: `Event: ${eventType.replace(/_/g, ' ')}`,
                        severity: 'info',
                        source: eventSource,
                        userId: user.id,
                        orderId: order.id,
                        description: `Action performed by ${eventSource} regarding ${eventType}.`,
                        metadata: {
                            prevStatus: 'pending',
                            newStatus: status,
                            location: eventSource.includes('Scanner') ? 'Warehouse A' : 'N/A'
                        }
                    });
                }
            }
        }

        console.log('Seeding complete.');
    } catch (error) {
        console.error('Seeding failed:', error);
    } finally {
        await sequelize.close();
    }
}

seed();
