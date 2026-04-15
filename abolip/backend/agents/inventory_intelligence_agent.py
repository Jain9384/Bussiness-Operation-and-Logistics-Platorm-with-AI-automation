import structlog
from langchain.tools import StructuredTool
from pydantic import BaseModel, Field
from config import get_settings

settings = get_settings()
log = structlog.get_logger()


class ForecastInput(BaseModel):
    sku: str = Field(description="Product SKU to forecast")
    horizon_days: int = Field(default=30, description="Forecast horizon in days")


class SupplierScoreInput(BaseModel):
    supplier_id: str = Field(description="Supplier UUID to score")


class ReorderInput(BaseModel):
    warehouse_id: str = Field(description="Warehouse UUID to check")


class InventoryIntelligenceAgent:
    """
    Responsible for: Demand forecasting, supplier performance scoring, smart reorder planning.
    """

    def __init__(self):
        self.demand_model = self._load_demand_model()

    def _load_demand_model(self):
        import os
        model_path = f"{settings.MODELS_DIR}/demand_model.pkl"
        if os.path.exists(model_path):
            import joblib
            return joblib.load(model_path)
        return None

    def get_tools(self) -> list:
        return [
            StructuredTool.from_function(
                func=self.forecast_demand,
                name="forecast_demand",
                description="Forecast demand for a SKU over a given horizon. Returns predicted daily quantities.",
                args_schema=ForecastInput,
            ),
            StructuredTool.from_function(
                func=self.score_supplier,
                name="score_supplier",
                description="Score a supplier on reliability, lead time, and on-time rate.",
                args_schema=SupplierScoreInput,
            ),
            StructuredTool.from_function(
                func=self.get_reorder_alerts,
                name="get_reorder_alerts",
                description="Get list of SKUs that have fallen below reorder point in a warehouse.",
                args_schema=ReorderInput,
            ),
        ]

    def forecast_demand(self, sku: str, horizon_days: int = 30) -> dict:
        log.info("Forecasting demand", sku=sku, horizon_days=horizon_days)
        if self.demand_model:
            return self._ml_forecast(sku, horizon_days)
        return self._naive_forecast(sku, horizon_days)

    def _ml_forecast(self, sku: str, horizon_days: int) -> dict:
        import pandas as pd
        from datetime import datetime, timedelta
        try:
            future = pd.DataFrame({
                "ds": [datetime.now() + timedelta(days=i) for i in range(horizon_days)]
            })
            forecast = self.demand_model.predict(future)
            total = float(forecast["yhat"].sum())
            daily_avg = total / horizon_days
            return {
                "sku": sku,
                "horizon_days": horizon_days,
                "total_forecasted_units": round(total),
                "daily_avg": round(daily_avg, 1),
                "confidence_interval": {
                    "lower": round(float(forecast["yhat_lower"].mean()), 1),
                    "upper": round(float(forecast["yhat_upper"].mean()), 1),
                },
                "model": "prophet",
            }
        except Exception as e:
            log.error("ML forecast failed", error=str(e))
            return self._naive_forecast(sku, horizon_days)

    def _naive_forecast(self, sku: str, horizon_days: int) -> dict:
        """Simple historical average fallback."""
        daily_avg = 42.0  # placeholder — in prod, query historical sales
        return {
            "sku": sku,
            "horizon_days": horizon_days,
            "total_forecasted_units": round(daily_avg * horizon_days),
            "daily_avg": daily_avg,
            "confidence_interval": {"lower": daily_avg * 0.8, "upper": daily_avg * 1.2},
            "model": "naive_avg",
        }

    def score_supplier(self, supplier_id: str) -> dict:
        """
        In production: query supplier table and compute composite score.
        Score components: on_time_rate (40%), quality_rejection_rate (30%), lead_time_variance (30%)
        """
        # Mock — replace with DB query
        mock_data = {
            "supplier_id": supplier_id,
            "on_time_rate": 0.91,
            "quality_rejection_rate": 0.03,
            "avg_lead_time_days": 4.5,
            "lead_time_variance": 0.8,
        }
        score = (
            0.40 * mock_data["on_time_rate"]
            + 0.30 * (1 - mock_data["quality_rejection_rate"])
            + 0.30 * max(0, 1 - mock_data["lead_time_variance"] / 5)
        )
        return {**mock_data, "composite_score": round(score, 3), "grade": self._grade(score)}

    def _grade(self, score: float) -> str:
        if score >= 0.9: return "A"
        if score >= 0.75: return "B"
        if score >= 0.6: return "C"
        return "D"

    def get_reorder_alerts(self, warehouse_id: str) -> dict:
        """In production: query inventory table for stock < reorder_point."""
        # Mock response
        alerts = [
            {"sku": "SKU-1042", "product": "Industrial Bearings 6204", "current_stock": 45, "reorder_point": 100, "shortfall": 55},
            {"sku": "SKU-2891", "product": "PVC Pipes 2-inch", "current_stock": 12, "reorder_point": 50, "shortfall": 38},
        ]
        return {"warehouse_id": warehouse_id, "alerts": alerts, "count": len(alerts)}
