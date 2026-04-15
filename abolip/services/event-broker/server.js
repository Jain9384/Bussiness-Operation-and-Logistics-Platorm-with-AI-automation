require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

// In-memory event store (acting as a basic Kafka log)
const events = [];

app.post('/events', (req, res) => {
    try {
        const { topic, payload } = req.body;

        if (!topic || !payload) {
            return res.status(400).json({ error: 'Missing topic or payload' });
        }

        const event = {
            id: `evt-${Date.now()}`,
            topic,
            payload,
            timestamp: Date.now()
        };

        events.push(event);

        // Keep only last 1000 events to prevent memory leak
        if (events.length > 1000) {
            events.shift();
        }

        // Broadcast to WebSocket clients (e.g., React Frontend)
        io.emit(topic, event);
        io.emit('all_events', event);

        console.log(`[BROKER] Event Received & Broadcasted -> Topic: ${topic} | ID: ${event.id}`);

        res.status(201).json({ status: 'published', event_id: event.id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Broker error' });
    }
});

// Endpoint for Python microservices to poll for new events
app.get('/events/poll', (req, res) => {
    const since = parseInt(req.query.since || '0', 10);
    const topicFilter = req.query.topic;

    let newEvents = events.filter(e => e.timestamp > since);

    if (topicFilter) {
        newEvents = newEvents.filter(e => e.topic === topicFilter);
    }

    res.json({ events: newEvents, current_timestamp: Date.now() });
});

io.on('connection', (socket) => {
    console.log(`Client connected to Event Broker: ${socket.id}`);
    socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
    });
});

const PORT = process.env.PORT || 5005;
server.listen(PORT, () => {
    console.log(`🚀 Event Broker (Kafka Mock) running on port ${PORT}`);
});
