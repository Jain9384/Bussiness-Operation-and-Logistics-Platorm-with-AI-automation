# api/routes/alerts.py
from fastapi import APIRouter
from pydantic import BaseModel
router = APIRouter()

@router.get("/active")
async def active_alerts():
    from agents.risk_management_agent import RiskManagementAgent
    agent = RiskManagementAgent()
    regions = ["Chennai", "Mumbai", "Delhi"]
    alerts = []
    for r in regions:
        result = agent.risk_assess(region=r)
        if result["severity"] > 0.3:
            alerts.append(result)
    return {"alerts": alerts, "count": len(alerts)}

@router.get("/risk/{region}")
async def risk_for_region(region: str):
    from agents.risk_management_agent import RiskManagementAgent
    agent = RiskManagementAgent()
    return agent.risk_assess(region=region)

class AcknowledgeBody(BaseModel):
    alert_id: str
    acknowledged_by: str

@router.post("/acknowledge")
async def acknowledge_alert(body: AcknowledgeBody):
    return {"status": "acknowledged", "alert_id": body.alert_id}
