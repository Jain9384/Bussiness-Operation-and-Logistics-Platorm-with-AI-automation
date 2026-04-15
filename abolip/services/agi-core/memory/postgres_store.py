import structlog
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from db.database import AsyncSessionLocal, AGIDecision, RiskEvent

log = structlog.get_logger()


class DecisionStore:
    """Persistent storage for AGI decisions in PostgreSQL."""

    async def save(self, data: dict) -> dict:
        async with AsyncSessionLocal() as db:
            decision = AGIDecision(
                trigger_event=data.get("trigger_event"),
                business_objective=data.get("business_objective"),
                context=data.get("context", {}),
                selected_strategy=data.get("selected_strategy", {}),
                confidence_score=data.get("confidence_score", 0.0),
                reasoning_trace=data.get("reasoning_trace", ""),
                agents_involved=data.get("agents_involved", []),
                simulation_results=data.get("simulation_results", []),
            )
            db.add(decision)
            await db.commit()
            await db.refresh(decision)
            log.info("Decision saved", id=str(decision.id))
            return {
                "id": str(decision.id),
                "business_objective": decision.business_objective,
                "selected_strategy": decision.selected_strategy,
                "confidence_score": decision.confidence_score,
                "trigger_event": decision.trigger_event,
                "created_at": str(decision.created_at),
            }

    async def get_recent(self, limit: int = 20) -> list[dict]:
        async with AsyncSessionLocal() as db:
            result = await db.execute(
                select(AGIDecision).order_by(desc(AGIDecision.created_at)).limit(limit)
            )
            decisions = result.scalars().all()
            return [
                {
                    "id": str(d.id),
                    "trigger_event": d.trigger_event,
                    "business_objective": d.business_objective,
                    "confidence_score": d.confidence_score,
                    "created_at": str(d.created_at),
                    "selected_strategy": d.selected_strategy,
                }
                for d in decisions
            ]

    async def update_outcome(self, decision_id: str, outcome: dict, score: float):
        async with AsyncSessionLocal() as db:
            result = await db.execute(
                select(AGIDecision).where(AGIDecision.id == decision_id)
            )
            decision = result.scalar_one_or_none()
            if decision:
                decision.actual_outcome = outcome
                decision.outcome_score = score
                await db.commit()
                log.info("Outcome updated", id=decision_id, score=score)

    async def save_risk_event(self, data: dict) -> dict:
        async with AsyncSessionLocal() as db:
            event = RiskEvent(
                event_type=data.get("event_type"),
                severity=data.get("severity", 0.0),
                affected_region=data.get("region"),
                weather_data=data.get("weather", {}),
                traffic_data={"index": data.get("traffic_index", 0)},
                delay_prediction=data.get("delay_probability", 0.0),
            )
            db.add(event)
            await db.commit()
            await db.refresh(event)
            return {"id": str(event.id)}
