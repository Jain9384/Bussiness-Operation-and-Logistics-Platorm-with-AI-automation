# api/routes/inventory.py
from fastapi import APIRouter
router = APIRouter()

@router.get("/forecast")
async def demand_forecast(sku: str = "SKU-1042", horizon_days: int = 30):
    from agents.inventory_intelligence_agent import InventoryIntelligenceAgent
    agent = InventoryIntelligenceAgent()
    return agent.forecast_demand(sku=sku, horizon_days=horizon_days)

@router.get("/reorder-alerts")
async def reorder_alerts(warehouse_id: str = "wh-001"):
    from agents.inventory_intelligence_agent import InventoryIntelligenceAgent
    agent = InventoryIntelligenceAgent()
    return agent.get_reorder_alerts(warehouse_id=warehouse_id)

@router.get("/supplier/{supplier_id}/score")
async def supplier_score(supplier_id: str):
    from agents.inventory_intelligence_agent import InventoryIntelligenceAgent
    agent = InventoryIntelligenceAgent()
    return agent.score_supplier(supplier_id=supplier_id)
