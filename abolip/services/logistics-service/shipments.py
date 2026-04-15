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
async def manual_reroute(shipment_id: str):
    """Manually trigger reroute for a specific shipment."""
    from logistics_strategy_agent import LogisticsStrategyAgent
    agent = LogisticsStrategyAgent()
    result = agent.optimize_route("Current Location", "Destination", [])
    return {"shipment_id": shipment_id, "reroute_result": result}

@router.post("/")
async def create_shipment(body: ShipmentCreate):
    """Create a new shipment API for Logistics microservice."""
    return {
        "status": "created", 
        "tracking_number": body.tracking_number, 
        "message": "Logistics backend received request"
    }
