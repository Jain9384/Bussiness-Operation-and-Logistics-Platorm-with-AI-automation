const { io } = require('socket.io-client');
const axios = require('axios');

const SOCKET_URL = 'http://localhost:5001';
const API_URL = 'http://localhost:5001/api';

async function verifyOperationalIntel() {
  console.log('🚀 Starting Operational Intelligence Verification...');
  
  const socket = io(SOCKET_URL);
  
  socket.on('connect', () => {
    console.log('✅ Connected to WebSocket');
    socket.emit('subscribe_analytics');
  });

  socket.on('operational_intelligence_update', (data) => {
    console.log('\n📊 Received Operational Intelligence Update:');
    console.log(`- Status: ${data.bottlenecks?.status}`);
    console.log(`- Order Efficiency: ${data.bottlenecks?.orderProcessing}%`);
    console.log(`- Inventory Sync: ${data.bottlenecks?.inventorySync}%`);
    console.log(`- Delivery Routing: ${data.bottlenecks?.deliveryRouting}%`);
    console.log(`- Summary Count: ${data.summary?.length} items`);
    console.log(`- Risks Count: ${data.riskAlerts?.alerts?.length}`);
    console.log(`- Timestamp: ${data.timestamp}`);
  });

  // 0. Find valid data
  console.log('\n🔍 Finding valid test data...');
  let testCustomerId, testInventoryId, testSKU;
  try {
    const customersRes = await axios.get(`${API_URL}/customers`);
    const inventoriesRes = await axios.get(`${API_URL}/inventory`);
    
    // getAllCustomers returns just the array
    const customers = Array.isArray(customersRes.data) ? customersRes.data : customersRes.data.data;
    testCustomerId = customers?.[0]?.customer_id || 1;
    
    // getAllInventory returns { success: true, data: [...] }
    const inventory = inventoriesRes.data.data || inventoriesRes.data;
    testInventoryId = inventory?.[0]?.inventory_id || 1;
    testSKU = inventory?.[0]?.sku || 'SKU-TEST';
    
    console.log(`✅ Using Customer: ${testCustomerId}, Inventory: ${testInventoryId}, SKU: ${testSKU}`);
  } catch (err) {
    console.warn('⚠️ Failed to fetch test data, using defaults:', err.message);
    testCustomerId = 1;
    testInventoryId = 1;
    testSKU = 'SKU001';
  }

  // 1. Simulate Order Creation
  console.log('\n📝 Simulating New Order...');
  try {
    const orderRes = await axios.post(`${API_URL}/orders`, {
      customer_id: testCustomerId,
      items: [
        {
          inventory_item_id: testInventoryId,
          sku: testSKU,
          product_name: 'Verification Test Component',
          quantity: 1,
          unit_price: 100
        }
      ],
      shipping_address: {
        street: 'Verification St',
        city: 'Coimbatore',
        state: 'Tamil Nadu',
        zip: '641001'
      }
    });
    console.log(`✅ Order Created: ${orderRes.data.data.order_id}`);
  } catch (err) {
    if (err.response) {
        console.error('❌ Failed to create order:', err.response.status, err.response.data);
    } else {
        console.error('❌ Failed to create order:', err.message);
    }
  }

  // 2. Wait and Simulate Order Status Change
  setTimeout(async () => {
    console.log('\n🔄 Simulating Order Status Change to "shipped"...');
    // Using a known order or the one just created if possible
    // For this simulation, we'll just trigger the broadcast manually if we can, 
    // but the backend should trigger it on order update.
    console.log('Waiting for backend broadcast logic to fire...');
  }, 2000);

  // 3. Simulate Inventory Update
  setTimeout(async () => {
    console.log('\n📦 Simulating Inventory Sync Activity...');
    // We emit module_activity to trigger sync rate changes
    socket.emit('module_activity', {
      userId: 1,
      module: 'Inventory',
      action: 'sync_update',
      timestamp: Date.now()
    });
    console.log('✅ Module activity emitted');
  }, 4000);

  // Keep alive for a bit to see updates
  setTimeout(() => {
    console.log('\n🏁 Verification Finished. Closing socket...');
    socket.disconnect();
    process.exit(0);
  }, 10000);
}

verifyOperationalIntel();
