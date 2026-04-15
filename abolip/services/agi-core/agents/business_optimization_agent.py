import structlog
from langchain.tools import StructuredTool
from pydantic import BaseModel, Field

log = structlog.get_logger()


class BusinessImpactInput(BaseModel):
    routes: list[dict] = Field(description="List of route scenarios with cost and delay data")
    base_revenue_per_shipment: float = Field(default=5000.0, description="Average revenue per shipment (INR)")
    num_shipments: int = Field(default=1, description="Number of shipments affected")


class KPIInput(BaseModel):
    period_days: int = Field(default=30, description="KPI evaluation period in days")


class BusinessOptimizationAgent:
    """
    Responsible for: Profit margin analysis, KPI scoring, operational efficiency evaluation.
    """

    def get_tools(self) -> list:
        return [
            StructuredTool.from_function(
                func=self.score_business_impact,
                name="score_business_impact",
                description="Score each route scenario for profit impact, penalty risk, and efficiency.",
                args_schema=BusinessImpactInput,
            ),
            StructuredTool.from_function(
                func=self.get_kpi_summary,
                name="get_kpi_summary",
                description="Get current operational KPI summary including on-time rate, cost per delivery, and efficiency score.",
                args_schema=KPIInput,
            ),
        ]

    def score_business_impact(
        self, routes: list[dict], base_revenue_per_shipment: float = 5000.0, num_shipments: int = 1
    ) -> list[dict]:
        log.info("Scoring business impact", num_routes=len(routes))
        scored = []
        for route in routes:
            extra_cost = route.get("expected_cost", 0) - route.get("base_cost", route.get("expected_cost", 0))
            delay_prob = route.get("delay_probability", 0.2)
            sla_penalty = delay_prob * 500 * num_shipments  # INR 500 SLA penalty per breach
            fuel_surcharge = extra_cost * num_shipments
            total_impact = fuel_surcharge + sla_penalty
            profit_delta = -total_impact  # negative = cost increase
            margin_impact_pct = (profit_delta / (base_revenue_per_shipment * num_shipments)) * 100

            business_score = max(0.0, 1.0 - (total_impact / (base_revenue_per_shipment * num_shipments * 0.5)))
            scored.append({
                **route,
                "sla_penalty_inr": round(sla_penalty, 2),
                "fuel_surcharge_inr": round(fuel_surcharge, 2),
                "total_cost_impact_inr": round(total_impact, 2),
                "margin_impact_pct": round(margin_impact_pct, 2),
                "business_score": round(business_score, 4),
            })
        return sorted(scored, key=lambda x: x["business_score"], reverse=True)

    def get_kpi_summary(self, period_days: int = 30) -> dict:
        """In production: query kpi_snapshots table."""
        return {
            "period_days": period_days,
            "on_time_rate": 0.887,
            "avg_cost_per_delivery_inr": 2840.0,
            "total_shipments": 1423,
            "delayed_shipments": 161,
            "cost_savings_inr": 284000.0,
            "agi_decisions_made": 47,
            "avg_decision_confidence": 0.82,
            "efficiency_score": 0.84,
            "customer_satisfaction": 4.3,
        }
