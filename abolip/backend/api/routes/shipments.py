# api/routes/shipments.py
from fastapi import APIRouter, Request, HTTPException
from pydantic import BaseModel
from typing import Optional

router = APIRouter()


class ShipmentCreate(BaseModel):
    tracking_number: str
    origin: str
    destination: str
    cargo_type: str
    cargo_value: float
    weight_kg: float
    customer_id: str
    sla_hours: int = 48
    packing_score: float = 0.5


@router.get("/live")
async def get_live_shipments():
    """Return all active shipments with status. In prod: query PostgreSQL."""
    return {
        "shipments": [
            {
                "id": "shp-001", "tracking_number": "ABOLI-2025-0001",
                "origin": "Krishnagiri", "destination": "Chennai",
                "status": "in_transit", "eta_min": 240,
                "risk_level": "high", "cargo_type": "electronics",
            },
            {
                "id": "shp-002", "tracking_number": "ABOLI-2025-0002",
                "origin": "Coimbatore", "destination": "Chennai",
                "status": "delayed", "eta_min": 480,
                "risk_level": "critical", "cargo_type": "pharma",
            },
        ],
        "total": 34,
        "at_risk": 12,
    }


@router.post("/{shipment_id}/reroute")
async def reroute_shipment(shipment_id: str, request: Request):
    """Manually trigger AGI reroute for a specific shipment."""
    agi = request.app.state.agi
    result = await agi.process_objective(
        f"Reroute shipment {shipment_id} due to manual override",
        {
            "trigger_event": "manual_reroute",
            "shipment_id": shipment_id,
            "region": "auto-detect",
        },
    )
    return {"shipment_id": shipment_id, "reroute_result": result}


@router.post("/")
async def create_shipment(body: ShipmentCreate, request: Request):
    """Create a new shipment. In prod: insert to PostgreSQL, then trigger AGI."""
    # Trigger AGI Core for Autonomous Driver Assignment and Risk Analysis
    agi = request.app.state.agi
    context = {
        "trigger_event": "order_created",
        "shipment_id": body.tracking_number, # using tracking number as temp id
        "origin": body.origin,
        "destination": body.destination,
        "packing_score": body.packing_score,
        "region": body.origin, # initial region is origin
        "candidate_routes": [] # To be filled by Logistics Agent
    }
    
    # Process asynchronously to not block API response
    import asyncio
    asyncio.create_task(agi.process_objective(
        f"Assign driver, evaluate risk, optimize route, and notify driver for order {body.tracking_number}", 
        context
    ))
    
    return {"status": "created", "tracking_number": body.tracking_number, "message": "AGI driver assignment and routing initiated"}
