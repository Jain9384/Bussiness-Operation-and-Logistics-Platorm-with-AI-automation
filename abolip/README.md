# 🧠 ABOLIP — AGI-Inspired Autonomous Business Operations & Logistics Intelligence Platform

**Level-5 Autonomous | Production-Ready | Startup-Grade | MCA Final Year Project**

---

## 🚀 Quick Start (3 commands)

```bash
make setup          # Creates .env, directories
# Edit .env → add OPENAI_API_KEY
make up             # Starts all 7 services via Docker Compose
make train-all      # Trains delay, demand, and RL models
```

**Services after `make up`:**
| Service | URL |
|---------|-----|
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/api/docs |
| Frontend Dashboard | http://localhost:3000 |
| MLflow Tracking | http://localhost:5000 |
| Grafana Monitoring | http://localhost:3001 (admin/admin123) |
| Prometheus | http://localhost:9090 |

---

## 📁 Project Structure

```
abolip/
├── backend/
│   ├── main.py                          # FastAPI app entry point
│   ├── config.py                        # Settings (Pydantic)
│   ├── requirements.txt                 # Python dependencies
│   ├── agi_core/
│   │   └── orchestrator.py             # 🧠 Central AGI Brain
│   ├── agents/
│   │   ├── logistics_strategy_agent.py  # Route optimization
│   │   ├── risk_management_agent.py     # Weather + traffic risk
│   │   ├── inventory_intelligence_agent.py  # Demand + reorder
│   │   ├── business_optimization_agent.py   # KPI + profit scoring
│   │   └── communication_agent.py       # SMS + reports
│   ├── memory/
│   │   ├── vector_store.py             # FAISS long-term memory
│   │   ├── short_term.py               # Redis short-term memory
│   │   └── postgres_store.py           # Decision persistence
│   ├── simulation/
│   │   └── digital_twin.py             # Monte Carlo simulator
│   ├── learning/
│   │   └── retraining_pipeline.py      # Auto model retraining
│   ├── api/routes/
│   │   ├── decisions.py
│   │   ├── shipments.py
│   │   ├── inventory.py
│   │   ├── analytics.py
│   │   ├── alerts.py
│   │   └── simulation.py
│   └── db/
│       └── database.py                 # SQLAlchemy ORM models
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── components/Dashboard.jsx    # Main dashboard UI
│       ├── services/api.js             # Axios API client
│       └── store/useStore.js           # Zustand state
├── ml_training/
│   ├── train_delay_model.py            # XGBoost + RF ensemble
│   ├── train_demand_model.py           # Prophet forecaster
│   └── train_rl_model.py               # PPO routing optimizer
├── docker/
│   ├── docker-compose.yml             # Full stack (7 services)
│   ├── Dockerfile.backend
│   └── Dockerfile.frontend
├── kubernetes/
│   ├── deployments/
│   │   ├── backend-deployment.yaml    # 3 replicas + HPA
│   │   └── postgres-statefulset.yaml
├── monitoring/
│   └── prometheus.yml
├── Makefile                           # Dev shortcuts
└── .env.example                       # Environment template
```

---

## 🔑 Required API Keys

| Key | Where to get | Required? |
|-----|-------------|-----------|
| `OPENAI_API_KEY` | platform.openai.com | ✅ Required |
| `GOOGLE_MAPS_KEY` | console.cloud.google.com | Optional (fallback built-in) |
| `OPENWEATHER_KEY` | openweathermap.org/api | Optional (mock data fallback) |
| `TWILIO_SID/TOKEN` | twilio.com | Optional (SMS alerts) |

---

## 🧠 How the AGI Core Works

```
User/System Trigger
       │
       ▼
AGI Core Orchestrator (orchestrator.py)
  ├── 1. Query FAISS for similar past decisions (vector_store.py)
  ├── 2. Build strategic prompt with context + memory
  ├── 3. LangChain agent delegates to tools:
  │       ├── risk_assess() → RiskManagementAgent
  │       ├── optimize_route() → LogisticsStrategyAgent
  │       ├── score_business_impact() → BusinessOptimizationAgent
  │       └── forecast_demand() → InventoryIntelligenceAgent
  ├── 4. DigitalTwin.run_scenarios() → Monte Carlo simulation
  ├── 5. Select best strategy by score
  ├── 6. CommunicationAgent.notify_customers()
  ├── 7. Save to PostgreSQL + FAISS
  └── 8. Return decision + reasoning trace
```

---

## 📊 AI Models

| Model | Algorithm | Purpose | Training |
|-------|-----------|---------|---------|
| Delay Predictor | XGBoost + RandomForest Ensemble | Binary: will shipment be delayed? | `make train-delay` |
| Demand Forecaster | Prophet | Daily unit demand for next 30/60/90 days | `make train-demand` |
| RL Route Optimizer | PPO (Stable-Baselines3) | Select optimal route via reinforcement learning | `make train-rl` |

---

## 🌧️ Simulate Chennai Rainfall Scenario

Via API:
```bash
curl -X POST http://localhost:8000/api/v1/decisions/trigger \
  -H "Content-Type: application/json" \
  -d '{
    "objective": "Mitigate delivery disruption due to heavy rainfall in Chennai",
    "trigger_event": "heavy_rainfall",
    "region": "Chennai",
    "weather_severity": 0.91,
    "traffic_index": 0.78,
    "active_shipments": 34,
    "candidate_routes": [
      {"route_id": "R001", "name": "NH-48 Direct", "duration_min": 240, "base_cost": 4800, "risk_score": 0.8},
      {"route_id": "R002", "name": "SH-48 Inland", "duration_min": 280, "base_cost": 5500, "risk_score": 0.2},
      {"route_id": "R003", "name": "ECR Bypass", "duration_min": 310, "base_cost": 5100, "risk_score": 0.6}
    ]
  }'
```

Or click **"🌧️ Simulate Chennai Rain"** on the Dashboard.

---

## 🏗️ Architecture

```
React Dashboard ──► FastAPI (8000) ──► AGI Core Orchestrator
                                            │
                          ┌─────────────────┼─────────────────┐
                          │                 │                 │
                    LangChain         AutoGen Multi      OpenAI GPT-4o
                   Tool-Use Agent     Agent Collab        Reasoning
                          │
              ┌───────────┼───────────┬──────────┐
              │           │           │          │
         Logistics    Risk Mgmt   Inventory   Business
           Agent        Agent      Agent      Agent
              │
    ┌─────────┼──────────┐
    │         │          │
  FAISS    Redis     PostgreSQL
  (LTM)    (STM)    (Decisions)
```

---

## 🚢 Production Deployment (Kubernetes)

```bash
# Build and push images
docker build -f docker/Dockerfile.backend -t abolip/backend:latest ./backend
docker build -f docker/Dockerfile.frontend -t abolip/frontend:latest ./frontend

# Create secrets
kubectl create secret generic abolip-secrets \
  --from-literal=openai-api-key=$OPENAI_API_KEY \
  --from-literal=database-url=$DATABASE_URL \
  --from-literal=redis-url=$REDIS_URL \
  --from-literal=postgres-user=abolip \
  --from-literal=postgres-password=secret \
  -n production

# Deploy
kubectl apply -f kubernetes/deployments/
```

---

## 📈 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/v1/decisions/trigger | Trigger AGI decision cycle |
| GET | /api/v1/decisions/history | Past decisions |
| GET | /api/v1/shipments/live | Live shipment status |
| POST | /api/v1/shipments/{id}/reroute | Force reroute |
| GET | /api/v1/alerts/active | Active risk alerts |
| GET | /api/v1/alerts/risk/{region} | Risk for region |
| GET | /api/v1/inventory/forecast | Demand forecast |
| GET | /api/v1/inventory/reorder-alerts | Low stock alerts |
| GET | /api/v1/analytics/kpi-dashboard | KPI summary |
| POST | /api/v1/simulation/run | Run digital twin |
| GET | /api/health | Health check |

Full interactive docs: http://localhost:8000/api/docs

---

## 🏫 MCA Final Year Notes

This project demonstrates:
- **Distributed AI Systems** — multi-agent coordination via LangChain + AutoGen
- **Machine Learning Engineering** — model training, evaluation, versioning (MLflow)
- **Software Architecture** — clean layered design, async FastAPI, PostgreSQL ORM
- **DevOps** — Docker Compose, Kubernetes, Prometheus/Grafana monitoring
- **Advanced AI** — RAG-style memory (FAISS), Reinforcement Learning (PPO), LLM orchestration

---

*Built with ❤️ using FastAPI, React, OpenAI, LangChain, FAISS, XGBoost, Prophet, and Stable-Baselines3*
