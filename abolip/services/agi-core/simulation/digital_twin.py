import numpy as np
import structlog
from dataclasses import dataclass, field
from typing import Any

log = structlog.get_logger()


@dataclass
class SimulationResult:
    route_id: str
    route: str
    base_cost: float
    expected_cost: float
    expected_delay_min: float
    p95_delay_min: float
    delay_probability: float
    simulation_score: float
    samples: int = 1000


class DigitalTwinSimulator:
    """
    Monte Carlo simulation engine — tests routes virtually before real-world execution.
    Integrates with AGI Core as the final step before strategy selection.
    """

    def __init__(self, iterations: int = 1000):
        from config import get_settings
        settings = get_settings()
        self.iterations = settings.SIMULATION_ITERATIONS or iterations

    def run_scenarios(self, routes: list[dict], context: dict) -> list[dict]:
        """
        Run Monte Carlo simulation for each candidate route.
        Returns scenarios ranked by simulation_score (best first).
        """
        log.info("Running digital twin simulation", routes=len(routes), iterations=self.iterations)
        results = []
        for route in routes:
            try:
                result = self._simulate_route(route, context)
                results.append(result)
            except Exception as e:
                log.error("Simulation failed for route", route=route.get("name"), error=str(e))

        return sorted(results, key=lambda r: r["simulation_score"], reverse=True)

    def _simulate_route(self, route: dict, context: dict) -> dict:
        """Monte Carlo simulation with 1000 iterations per route."""
        weather_factor = context.get("weather_severity", 0.2)
        traffic_factor = context.get("traffic_index", 0.3)
        base_time = route.get("duration_min", 300)
        base_cost = route.get("base_cost", 5000)
        sla_minutes = route.get("sla_minutes", base_time * 1.3)
        route_risk = route.get("risk_score", 0.3)

        delay_samples = []
        cost_samples = []

        rng = np.random.default_rng(seed=42)  # reproducible

        for _ in range(self.iterations):
            # Weather impact: normally distributed around mean severity
            w_impact = rng.normal(weather_factor, weather_factor * 0.2)
            w_impact = max(0, min(1.5, w_impact))

            # Traffic impact
            t_impact = rng.normal(traffic_factor, traffic_factor * 0.25)
            t_impact = max(0, min(1.5, t_impact))

            # Route-specific risk variance
            r_factor = rng.normal(route_risk, 0.1)
            r_factor = max(0, r_factor)

            # Simulated delay = base time × (1 + combined impact factor)
            delay = base_time * (1 + 0.4 * w_impact + 0.3 * t_impact + 0.3 * r_factor)
            cost = base_cost * (1 + max(0, t_impact * 0.15) + max(0, r_factor * 0.1))

            delay_samples.append(delay)
            cost_samples.append(cost)

        delay_arr = np.array(delay_samples)
        cost_arr = np.array(cost_samples)

        expected_delay = float(np.median(delay_arr))
        p95_delay = float(np.percentile(delay_arr, 95))
        expected_cost = float(np.mean(cost_arr))
        delay_prob = float(np.mean(delay_arr > sla_minutes))

        # Score: lower cost + lower delay prob = higher score
        cost_range = base_cost * 0.5 or 1
        cost_score = max(0, 1 - (expected_cost - base_cost) / cost_range)
        sla_score = 1 - delay_prob
        risk_score_val = 1 - route_risk
        sim_score = 0.35 * cost_score + 0.45 * sla_score + 0.20 * risk_score_val

        return {
            "route_id": route.get("route_id", "unknown"),
            "route": route.get("name", "Unknown Route"),
            "base_cost": round(base_cost, 2),
            "expected_cost": round(expected_cost, 2),
            "cost_delta": round(expected_cost - base_cost, 2),
            "expected_delay_min": round(expected_delay - base_time, 1),
            "p95_delay_min": round(p95_delay - base_time, 1),
            "delay_probability": round(delay_prob, 4),
            "simulation_score": round(sim_score, 4),
            "sla_minutes": sla_minutes,
            "samples": self.iterations,
        }

    def compare_with_baseline(self, best_scenario: dict, baseline: dict) -> dict:
        """Generate human-readable comparison report."""
        return {
            "cost_savings_vs_baseline": round(
                baseline.get("expected_cost", 0) - best_scenario.get("expected_cost", 0), 2
            ),
            "delay_reduction_min": round(
                baseline.get("expected_delay_min", 0) - best_scenario.get("expected_delay_min", 0), 1
            ),
            "risk_reduction": round(
                baseline.get("delay_probability", 0) - best_scenario.get("delay_probability", 0), 4
            ),
            "recommended_route": best_scenario.get("route"),
            "confidence": best_scenario.get("simulation_score"),
        }
