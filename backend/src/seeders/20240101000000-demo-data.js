'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Clear existing data
    await queryInterface.bulkDelete('Users', null, {});
    await queryInterface.bulkDelete('Products', null, {});
    await queryInterface.bulkDelete('Orders', null, {});
    await queryInterface.bulkDelete('OrderItems', null, {});
    await queryInterface.bulkDelete('Events', null, {});

    // Insert sample users
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await queryInterface.bulkInsert('Users', [{
      id: '11111111-1111-1111-1111-111111111111',
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date(),
      updatedAt: new Date()
    }, {
      id: '22222222-2222-2222-2222-222222222222',
      name: 'John Doe',
      email: 'john@example.com',
      password: hashedPassword,
      role: 'user',
      createdAt: new Date(),
      updatedAt: new Date()
    }]);

    // Insert sample products
    await queryInterface.bulkInsert('Products', [{
      id: '33333333-3333-3333-3333-333333333333',
      name: 'Express Shipping',
      description: 'Next day delivery service',
      price: 25.99,
      stock: 1000,
      imageUrl: '/images/express-shipping.jpg',
      createdAt: new Date(),
      updatedAt: new Date()
    }, {
      id: '44444444-4444-4444-4444-444444444444',
      name: 'Standard Shipping',
      description: '3-5 business days delivery',
      price: 12.99,
      stock: 2000,
      imageUrl: '/images/standard-shipping.jpg',
      createdAt: new Date(),
      updatedAt: new Date()
    }]);

    // Insert sample orders
    const order1 = (await queryInterface.bulkInsert('Orders', [{
      id: '55555555-5555-5555-5555-555555555555',
      userId: '22222222-2222-2222-2222-222222222222',
      status: 'processing',
      totalAmount: 38.98,
      shippingAddress: '123 Main St, Anytown, USA',
      paymentStatus: 'paid',
      createdAt: new Date(),
      updatedAt: new Date()
    }], { returning: true }))[0];

    // Insert order items
    await queryInterface.bulkInsert('OrderItems', [{
      id: '66666666-6666-6666-6666-666666666666',
      orderId: order1,
      productId: '33333333-3333-3333-3333-333333333333',
      quantity: 1,
      price: 25.99,
      createdAt: new Date(),
      updatedAt: new Date()
    }, {
      id: '77777777-7777-7777-7777-777777777777',
      orderId: order1,
      productId: '44444444-4444-4444-4444-444444444444',
      quantity: 1,
      price: 12.99,
      createdAt: new Date(),
      updatedAt: new Date()
    }]);

    // Insert sample events
    await queryInterface.bulkInsert('Events', [{
      id: '88888888-8888-8888-8888-888888888888',
      type: 'order_created',
      status: 'success',
      message: 'Order created successfully',
      metadata: JSON.stringify({ orderId: order1 }),
      userId: '22222222-2222-2222-2222-222222222222',
      orderId: order1,
      createdAt: new Date(),
      updatedAt: new Date()
    }]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Users', null, {});
    await queryInterface.bulkDelete('Products', null, {});
    await queryInterface.bulkDelete('Orders', null, {});
    await queryInterface.bulkDelete('OrderItems', null, {});
    await queryInterface.bulkDelete('Events', null, {});
  }
};
