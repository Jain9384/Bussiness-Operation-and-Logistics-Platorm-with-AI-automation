import os
import structlog
from typing import Any
from langchain.tools import StructuredTool
from pydantic import BaseModel, Field

from config import get_settings

settings = get_settings()
log = structlog.get_logger()


# ─── Tool Input Schemas ────────────────────────────────────────────────────────

class RouteInput(BaseModel):
    origin: str = Field(description="Origin city or address")
    destination: str = Field(description="Destination city or address")
    avoid_zones: list[str] = Field(default=[], description="Regions/roads to avoid")


class FuelInput(BaseModel):
    distance_km: float = Field(description="Distance in kilometers")
    vehicle_type: str = Field(description="Vehicle type: truck, van, motorcycle")


class DriverInput(BaseModel):
    shipment_origin: str = Field(description="City or region where the driver is needed")


class TradeoffInput(BaseModel):
    routes: list[dict] = Field(description="List of route options with cost and time")
    priority: str = Field(default="balanced", description="cost | speed | balanced")


# ─── Agent ────────────────────────────────────────────────────────────────────

class LogisticsStrategyAgent:
    """
    Responsible for: Route optimization, fuel efficiency, cost-time tradeoff analysis.
    Tools: Google Maps API (fallback to heuristic), RL routing model, fuel calculator.
    """

    FUEL_RATES = {"truck": 0.35, "van": 0.18, "motorcycle": 0.08, "default": 0.25}
    DIESEL_PRICE = 92.5  # INR per litre (update via config in production)

    def __init__(self):
        try:
            import googlemaps
            self.gmaps = googlemaps.Client(key=settings.GOOGLE_MAPS_KEY) if settings.GOOGLE_MAPS_KEY else None
        except ImportError:
            self.gmaps = None

        # Load RL model if available
        self.rl_model = self._load_rl_model()

    def _load_rl_model(self):
        model_path = f"{settings.MODELS_DIR}/rl_router_v2.zip"
        if os.path.exists(model_path):
            try:
                from stable_baselines3 import PPO
                return PPO.load(model_path)
            except Exception as e:
                log.warning("RL model load failed, using heuristic", error=str(e))
        return None

    def get_tools(self) -> list:
        return [
            StructuredTool.from_function(
                func=self.optimize_route,
                name="optimize_route",
                description="Find and rank alternative routes given origin, destination, and zones to avoid.",
                args_schema=RouteInput,
            ),
            StructuredTool.from_function(
                func=self.calculate_fuel_cost,
                name="calculate_fuel_cost",
                description="Calculate total fuel cost for a given distance and vehicle type.",
                args_schema=FuelInput,
            ),
            StructuredTool.from_function(
                func=self.score_route_tradeoff,
                name="score_route_tradeoff",
                description="Score and rank routes based on cost vs time priority.",
                args_schema=TradeoffInput,
            ),
            StructuredTool.from_function(
                func=self.assign_driver,
                name="assign_driver",
                description="Automatically score and assign the best available driver for a new shipment.",
                args_schema=DriverInput,
            ),
        ]

    def optimize_route(self, origin: str, destination: str, avoid_zones: list[str]) -> dict:
        log.info("Optimizing route", origin=origin, destination=destination)
        if self.gmaps:
            return self._gmaps_optimize(origin, destination, avoid_zones)
        return self._heuristic_optimize(origin, destination, avoid_zones)

    def _gmaps_optimize(self, origin: str, destination: str, avoid_zones: list) -> dict:
        try:
            result = self.gmaps.directions(
                origin, destination, alternatives=True, departure_time="now"
            )
            routes = []
            for i, leg in enumerate(result[:3]):
                summary = leg["legs"][0]
                routes.append({
                    "route_id": f"gmaps_{i}",
                    "name": leg.get("summary", f"Route {i+1}"),
                    "distance_km": summary["distance"]["value"] / 1000,
                    "duration_min": summary["duration"]["value"] / 60,
                    "base_cost": self.calculate_fuel_cost(
                        summary["distance"]["value"] / 1000, "truck"
                    ),
                })
            return {"routes": routes, "source": "google_maps"}
        except Exception as e:
            log.error("Google Maps failed", error=str(e))
            return self._heuristic_optimize(origin, destination, avoid_zones)

    def _heuristic_optimize(self, origin: str, destination: str, avoid_zones: list) -> dict:
        """Fallback A* Engine when Maps API is unavailable."""
        import heapq
        
        # Mock Distance Matrix Graph
        graph = {
            "Chennai": {"Kanchipuram": 75, "Vellore": 140, "Pondicherry": 150},
            "Kanchipuram": {"Chennai": 75, "Vellore": 70, "Krishnagiri": 180},
            "Vellore": {"Chennai": 140, "Kanchipuram": 70, "Krishnagiri": 120, "Bangalore": 210},
            "Krishnagiri": {"Vellore": 120, "Kanchipuram": 180, "Coimbatore": 230, "Bangalore": 90},
            "Pondicherry": {"Chennai": 150, "Cuddalore": 25, "Trichy": 200},
            "Coimbatore": {"Krishnagiri": 230, "Salem": 170, "Madurai": 210},
            "Bangalore": {"Vellore": 210, "Krishnagiri": 90, "Mysore": 150}
        }
        
        def a_star(start, end, graph):
            if start not in graph or end not in graph:
                return [start, end], 350.0  # Fallback if unmapped
            queue = [(0, start, [])]
            visited = set()
            while queue:
                (cost, node, path) = heapq.heappop(queue)
                if node not in visited:
                    visited.add(node)
                    path = path + [node]
                    if node == end:
                        return path, cost
                    for next_node, weight in graph.get(node, {}).items():
                        if next_node not in visited and next_node not in avoid_zones:
                            heapq.heappush(queue, (cost + weight, next_node, path))
            return [], float('inf')

        # A* Routing
        optimal_path, distance = a_star(origin, destination, graph)
        
        routes = [
            {
                "route_id": "A_STAR_OPT",
                "name": f"A* Path: {' -> '.join(optimal_path)}",
                "distance_km": distance,
                "duration_min": distance * 1.5,
                "base_cost": self.calculate_fuel_cost(distance, "truck"),
                "risk_score": 0.2,
            }
        ]
        
        # Fallbacks
        if distance == float('inf') or not optimal_path:
            routes = [{
                "route_id": "FALLBACK_DIRECT",
                "name": f"Direct Air Distance ({origin} → {destination})",
                "distance_km": 300.0,
                "duration_min": 300.0 * 1.8,
                "base_cost": self.calculate_fuel_cost(300.0, "truck"),
                "risk_score": 0.5,
            }]

        return {"routes": routes, "source": "A_Star_Engine"}

    def calculate_fuel_cost(self, distance_km: float, vehicle_type: str) -> float:
        rate = self.FUEL_RATES.get(vehicle_type, self.FUEL_RATES["default"])
        return round(distance_km * rate * self.DIESEL_PRICE, 2)

    def score_route_tradeoff(self, routes: list[dict], priority: str = "balanced") -> list[dict]:
        weights = {
            "cost": {"cost": 0.7, "time": 0.2, "risk": 0.1},
            "speed": {"cost": 0.1, "time": 0.7, "risk": 0.2},
            "balanced": {"cost": 0.35, "time": 0.40, "risk": 0.25},
        }.get(priority, {"cost": 0.35, "time": 0.40, "risk": 0.25})

        max_cost = max(r.get("base_cost", 1) for r in routes) or 1
        max_time = max(r.get("duration_min", 1) for r in routes) or 1

        for route in routes:
            cost_score = 1 - (route.get("base_cost", 0) / max_cost)
            time_score = 1 - (route.get("duration_min", 0) / max_time)
            risk_score = 1 - route.get("risk_score", 0.5)
            route["composite_score"] = round(
                weights["cost"] * cost_score
                + weights["time"] * time_score
                + weights["risk"] * risk_score,
                4,
            )

        return sorted(routes, key=lambda r: r["composite_score"], reverse=True)

    def assign_driver(self, shipment_origin: str) -> dict:
        log.info("Assigning driver based on AI score", origin=shipment_origin)
        # Mock database fetch of available drivers (In production, query DB)
        candidate_drivers = [
            {"id": "d-001", "name": "Rajesh K.", "availability": 1.0, "performance_score": 0.95, "proximity_score": 0.8, "fuel_efficiency": 0.9},
            {"id": "d-002", "name": "Muthu V.", "availability": 1.0, "performance_score": 0.80, "proximity_score": 0.9, "fuel_efficiency": 0.75},
            {"id": "d-003", "name": "Surya T.", "availability": 0.0, "performance_score": 0.98, "proximity_score": 1.0, "fuel_efficiency": 0.88},
        ]
        
        available = [d for d in candidate_drivers if d["availability"] > 0]
        if not available:
            return {"status": "failed", "reason": "No drivers available"}
            
        scored_drivers = []
        for d in available:
            # AI Scoring Formula: (0.4 * availability) + (0.3 * performance) + (0.2 * proximity) + (0.1 * fuel)
            score = (
                (0.4 * d["availability"]) +
                (0.3 * d["performance_score"]) +
                (0.2 * d["proximity_score"]) +
                (0.1 * d["fuel_efficiency"])
            )
            scored_drivers.append({**d, "ai_score": round(score, 4)})
            
        best_driver = sorted(scored_drivers, key=lambda x: x["ai_score"], reverse=True)[0]
        return {
            "status": "success",
            "driver_name": best_driver["name"],
            "driver_id": best_driver["id"],
            "ai_score": best_driver["ai_score"],
            "assigned_origin": shipment_origin
        }
