# AGI Core - REST API Design (FastAPI)

The AGI module is a standalone Python/FastAPI microservice that interfaces with the existing Node.js backend to provide autonomous decision making.

## Base URL
`http://localhost:8000/api/v1/agi`

---

## 1. Orchestrator Endpoints

### `POST /orchestrator/trigger`
**Description:** Forces the Orchestrator to evaluate a high-level scenario or disruption manually.
**Request Body:**
```json
{
  "event_type": "WEATHER_DISRUPTION",
  "severity": "HIGH",
  "location": "Chennai",
  "context": "Heavy rainfall predicting 5-day flood."
}
```
**Response:**
```json
{
  "session_id": "8bc0e419-uuid",
  "status": "PROCESSING",
  "active_agents": ["Sentinel", "Routing", "Finance"]
}
```

### `GET /orchestrator/status/{session_id}`
**Description:** Streams the real-time reasoning and negotiation between agents using WebSockets or Server-Sent Events (SSE).

---

## 2. Memory System Endpoints

### `GET /memory/semantic-search`
**Description:** Queries Long-Term semantic memory using FAISS vector search.
**Query Params:** `query=Port Strike Mumbai`
**Response:**
```json
{
  "matches": [
    {
      "memory_id": "uuid",
      "similarity_score": 0.92,
      "scenario": "Port Strike Mumbai 2024",
      "decision_taken": "Rerouted to Kandla Port",
      "financial_impact": -5000.00
    }
  ]
}
```

---

## 3. Simulation Engine Endpoints

### `POST /simulation/run-digital-twin`
**Description:** Runs Monte Carlo simulation on proposed logistics routes.
**Request Body:**
```json
{
  "route_id": "RT-1092",
  "variables_to_test": {
    "fuel_price": "+10%",
    "driver_delay_probability": 0.3
  },
  "iterations": 1000
}
```
**Response:**
```json
{
  "summary": {
    "expected_cost": 4500.50,
    "delay_probability": "15%",
    "optimal_path_found": true
  }
}
```

---

## 4. Continuous Learning Endpoints

### `POST /models/retrain`
**Description:** Triggers Airflow pipeline to retrain Delay Prediction or Demand Forecasting models via RL/Supervised learning.
**Request Body:**
```json
{
  "model_type": "delay_prediction_xgboost"
}
```
**Response:** `{"status": "RETRAINING_STARTED"}`
