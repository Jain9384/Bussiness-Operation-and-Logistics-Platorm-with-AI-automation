from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, List
from core.orchestrator import AGIOrchestrator

app = FastAPI(
    title="Autonomous Logistics AGI Core",
    description="Level-5 AGI Orchestrator for real-time logistics decision making.",
    version="1.0.0"
)

# Initialize the Brain
orchestrator = AGIOrchestrator()

class DisruptionEvent(BaseModel):
    event_id: str
    event_type: str
    severity: str
    location: str
    context: str

class SimulationRequest(BaseModel):
    route_id: str
    variables_to_test: Dict[str, Any]
    iterations: int = 1000

@app.post("/api/v1/agi/orchestrator/trigger")
async def trigger_agi_reasoning(event: DisruptionEvent):
    """
    Triggers the AGI Orchestrator to parse a disruption event, 
    consult Long-Term Memory, and spawn specialized agents.
    """
    try:
        result = await orchestrator.trigger_event(event.dict())
        return {
            "status": "PROCESSING",
            "message": "AGI reasoning initiated via Multi-Agent System.",
            "session_id": result.get("strategy_executed", {}).get("selected_strategy", "Unknown")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/agi/simulation/run-digital-twin")
async def run_digital_twin_simulation(sim_request: SimulationRequest):
    """
    Runs a Monte Carlo simulation for complex routing decisions.
    """
    from core.digital_twin import run_monte_carlo
    result = await run_monte_carlo(
        route_id=sim_request.route_id,
        variables=sim_request.variables_to_test,
        iterations=sim_request.iterations
    )
    return {"status": "SUCCESS", "summary": result}

@app.get("/api/v1/agi/health")
def health_check():
    return {"status": "ONLINE", "agents_active": True}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
