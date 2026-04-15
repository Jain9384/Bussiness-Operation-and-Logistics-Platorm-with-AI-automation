# api/routes/simulation.py
from fastapi import APIRouter
from pydantic import BaseModel
router = APIRouter()

class SimulationRequest(BaseModel):
    routes: list[dict]
    weather_severity: float = 0.5
    traffic_index: float = 0.4
    active_shipments: int = 10

@router.post("/run")
async def run_simulation(body: SimulationRequest):
    from simulation.digital_twin import DigitalTwinSimulator
    sim = DigitalTwinSimulator()
    context = {
        "weather_severity": body.weather_severity,
        "traffic_index": body.traffic_index,
        "active_shipments": body.active_shipments,
    }
    results = sim.run_scenarios(body.routes, context)
    return {"scenarios": results, "best": results[0] if results else None}
