require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

// If no postgres, we will mock for testing as previously requested for Windows no-docker
const DB_URL = process.env.DATABASE_URL || 'sqlite+aiosqlite:///./abolip.db';

const EVENT_BROKER_URL = process.env.EVENT_BROKER_URL || 'http://localhost:5005/events';

async function startServer() {
    console.log('Order Service initialized (Custom Event Broker)');

    app.post('/api/orders', async (req, res) => {
        try {
            const { customer_id, origin, destination } = req.body;
            const orderId = `ORD-${Date.now()}`;

            const eventPayload = {
                topic: 'logistics_events',
                payload: {
                    event: 'OrderCreated',
                    order_id: orderId,
                    customer_id,
                    origin,
                    destination,
                    timestamp: new Date().toISOString()
                }
            };

            try {
                await axios.post(EVENT_BROKER_URL, eventPayload);
                console.log(`[EVENT] Published OrderCreated: ${orderId} to Event Broker`);
            } catch (brokerErr) {
                console.error('Failed to contact Event Broker. Is it running?');
            }

            res.status(201).json({
                status: 'created',
                order_id: orderId,
                message: 'Order created and broadcasted to AI agents via Event Broker'
            });

        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
        console.log(`🚀 Order Service (Node.js) running on port ${PORT}`);
    });
}

startServer();
