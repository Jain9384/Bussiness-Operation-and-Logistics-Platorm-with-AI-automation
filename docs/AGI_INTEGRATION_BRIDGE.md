# AGI Integration Bridge: Node.js ↔ Python FastAPI

The Logistics Platform relies on a Node.js (Express) backend for standard CRUD, Authentication, and UI data serving. The new AGI Core operates as an independent Python microservice (FastAPI).

## 1. Architecture Flow

1. **Frontend (React)** ➔ `POST /api/orders`
2. **Node.js Endpoint** saves the order to PostgreSQL (`orders` table).
3. **Node.js Webhook/Event Emitter** triggers an async API call to the Python AGI Core: `POST http://agi-core:8000/api/v1/agi/orchestrator/trigger`
4. **Python AGI Core** takes over:
   - Queries `pgvector` for past routing memory.
   - Spins up AutoGen multi-agent system (Routing, Finance, Risk).
   - Simulates delivery via Digital Twin.
   - Pushes an actionable strategy back to Node.js via an internal callback webhook or writes directly to PostgreSQL.
5. **Node.js** streams the AGI reasoning trace directly to the **React Frontend** via `Socket.io` or `SSE`.

---

## 2. Shared Database (PostgreSQL)

Both Express and FastAPI must share the **same PostgreSQL database**.
- Node.js manages business tables (`users`, `orders`, `inventory`).
- Python manages AGI tables (`agi_long_term_memory`, `agi_short_term_memory`).
- **Extension Required:** The database must have the `pgvector` extension installed.

---

## 3. Webhook Example (Node.js -> Python)

**Inside `backend/src/controllers/orderController.js` (Existing App)**
```javascript
const axios = require('axios');

exports.createOrder = async (req, res) => {
    // 1. Traditional Save to DB
    const order = await Order.create(req.body);

    // 2. Trigger AGI Operations (Async, non-blocking)
    try {
        await axios.post('http://localhost:8000/api/v1/agi/orchestrator/trigger', {
            event_id: order.id,
            event_type: 'NEW_HIGH_VALUE_ORDER',
            severity: 'NORMAL',
            location: req.body.destination,
            context: 'Standard routing protocols initiated.'
        });
    } catch (err) {
        console.error("AGI Orchestrator Offline", err);
    }

    // 3. Return immediate response to user
    res.status(201).json({ success: true, order, message: "AGI Routing Engaged." });
};
```

---

## 4. WebSocket Example (Python -> Node.js -> Frontend)

To show the "Brain Thinking" live on the dashboard:
1. Python side (`orchestrator.py`) emits small JSON packets as agents "speak".
2. Node.js listens on `Redis PubSub` channel `agi_agent_chat`.
3. Node.js forwards this to React via `Socket.io` over `wss://`.

```javascript
// Node.js Code
redis.subscribe('agi_agent_chat', (message) => {
    io.emit('agi_stream', JSON.parse(message));
});
```
```python
# Python Code
redis_client.publish('agi_agent_chat', json.dumps({
    "agent": "RiskAgent", 
    "thought": "Simulating cyclone delay vectors for route A."
}))
```
