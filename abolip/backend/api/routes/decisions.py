from fastapi import APIRouter, Request, HTTPException, Depends
from pydantic import BaseModel
from typing import Any
from db.database import get_db
from memory.postgres_store import DecisionStore

router = APIRouter()


class ObjectiveRequest(BaseModel):
    objective: str
    region: str = "Chennai"
    active_shipments: int = 0
    weather_severity: float = 0.0
    traffic_index: float = 0.0
    time_pressure: str = "normal"
    trigger_event: str = "manual"
    candidate_routes: list[dict] = []
    affected_customers: list[dict] = []


@router.post("/trigger")
async def trigger_decision(body: ObjectiveRequest, request: Request):
    """Trigger the AGI Core to process a business objective."""
    agi = request.app.state.agi
    context = body.model_dump()
    result = await agi.process_objective(body.objective, context)
    return {"status": "success", "result": result}


@router.get("/history")
async def get_decision_history(limit: int = 20):
    """Get paginated list of past AGI decisions."""
    store = DecisionStore()
    decisions = await store.get_recent(limit=limit)
    return {"decisions": decisions, "count": len(decisions)}


@router.get("/{decision_id}")
async def get_decision(decision_id: str):
    """Get a specific decision by ID."""
    store = DecisionStore()
    decisions = await store.get_recent(limit=100)
    match = next((d for d in decisions if d["id"] == decision_id), None)
    if not match:
        raise HTTPException(status_code=404, detail="Decision not found")
    return match


@router.post("/{decision_id}/outcome")
async def record_outcome(decision_id: str, outcome: dict):
    """Record actual outcome after delivery completes — feeds learning loop."""
    store = DecisionStore()
    score = outcome.get("score", 0.8)
    await store.update_outcome(decision_id, outcome, score)
    return {"status": "outcome recorded", "decision_id": decision_id}
