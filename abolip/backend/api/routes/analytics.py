# api/routes/analytics.py
from fastapi import APIRouter
router = APIRouter()

@router.get("/kpi-dashboard")
async def kpi_dashboard(period_days: int = 30):
    from agents.business_optimization_agent import BusinessOptimizationAgent
    agent = BusinessOptimizationAgent()
    return agent.get_kpi_summary(period_days=period_days)

@router.get("/cost-report")
async def cost_report():
    return {
        "total_cost_inr": 4042800.0,
        "avg_per_delivery_inr": 2840.0,
        "cost_savings_inr": 284000.0,
        "savings_pct": 6.57,
        "period": "last_30_days",
    }
