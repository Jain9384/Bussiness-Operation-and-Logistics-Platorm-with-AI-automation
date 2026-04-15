import os
import asyncio
import httpx
import structlog
from langchain.tools import StructuredTool
from pydantic import BaseModel, Field

from config import get_settings

settings = get_settings()
log = structlog.get_logger()

RISK_THRESHOLDS = {
    "low": 0.3,
    "moderate": 0.5,
    "high": 0.7,
    "critical": 0.85,
}


class RiskAssessInput(BaseModel):
    region: str = Field(description="City or region name to assess")
    shipment_ids: list[str] = Field(default=[], description="Shipment IDs to evaluate")
    packing_score: float = Field(default=0.5, description="Packing quality score (0 to 1, where higher is worse)")

class RecalculateRiskInput(BaseModel):
    shipment_id: str = Field(description="ID of the shipment to re-evaluate")
    region: str = Field(description="Current region of the shipment")
    packing_score: float = Field(default=0.5, description="Packing risk score")


class WeatherInput(BaseModel):
    city: str = Field(description="City name for weather lookup")


class RiskManagementAgent:
    """
    Responsible for: Weather disruption detection, traffic prediction, anomaly detection.
    """

    def __init__(self):
        self.delay_model = self._load_delay_model()
        self.anomaly_model = self._load_anomaly_model()

    def _load_delay_model(self):
        model_path = f"{settings.MODELS_DIR}/delay_model.pkl"
        if os.path.exists(model_path):
            import joblib
            return joblib.load(model_path)
        return None

    def _load_anomaly_model(self):
        model_path = f"{settings.MODELS_DIR}/anomaly_model.pkl"
        if os.path.exists(model_path):
            import joblib
            return joblib.load(model_path)
            
        # Enterprise Fallback: Train an Isolation Forest on typical logistics anomaly data
        try:
            from sklearn.ensemble import IsolationForest
            import numpy as np
            
            # Synthetic training data representing "normal" operations 
            # Features: [Rain, Visibility, Wind, Traffic, Humidity, Packing Risk]
            X_train = np.array([
                [0.1, 0.9, 0.2, 0.3, 0.6, 0.5],
                [0.0, 1.0, 0.1, 0.2, 0.5, 0.5],
                [0.2, 0.8, 0.3, 0.4, 0.7, 0.4],
                [0.0, 0.9, 0.1, 0.1, 0.4, 0.6],
                [0.3, 0.7, 0.4, 0.5, 0.8, 0.4],
                [0.1, 0.8, 0.2, 0.6, 0.7, 0.3],
                [0.05, 0.95, 0.15, 0.25, 0.55, 0.45],
                [0.15, 0.85, 0.25, 0.35, 0.65, 0.55]
            ])
            clf = IsolationForest(random_state=42, contamination=0.1)
            clf.fit(X_train)
            log.info("Initialized Scikit-Learn IsolationForest for Anomaly Detection")
            return clf
        except ImportError:
            log.warning("scikit-learn not installed, falling back to heuristic anomalies")
            return None

    def get_tools(self) -> list:
        return [
            StructuredTool.from_function(
                func=self.risk_assess,
                name="risk_assess",
                description="Assess risk level for a region based on weather and traffic. Returns severity score and recommendations.",
                args_schema=RiskAssessInput,
            ),
            StructuredTool.from_function(
                func=self.get_weather,
                name="get_weather",
                description="Get current weather conditions for a city.",
                args_schema=WeatherInput,
            ),
            StructuredTool.from_function(
                func=self.recalculate_shipment_risk,
                name="recalculate_shipment_risk",
                description="Force a recalculation of a specific shipment's risk based on live factors.",
                args_schema=RecalculateRiskInput,
            ),
        ]

    def risk_assess(self, region: str, shipment_ids: list[str] = [], packing_score: float = 0.5) -> dict:
        log.info("Assessing risk", region=region)
        weather = self.get_weather(region)
        traffic = self._get_traffic_index(region)
        features = self._build_features(weather, traffic, packing_score)
        delay_prob = self._predict_delay(features)
        anomaly = self._detect_anomaly(features)
        severity = self._compute_severity(weather, traffic, delay_prob, packing_score)
        risk_level = self._classify(severity)

        return {
            "region": region,
            "severity": round(severity, 3),
            "risk_level": risk_level,
            "delay_probability": round(delay_prob, 3),
            "anomaly_detected": anomaly,
            "weather": weather,
            "traffic_index": round(traffic, 3),
            "event_type": self._classify_event_type(weather),
            "recommendation": self._recommend(risk_level),
            "affected_shipments": len(shipment_ids),
        }

    def get_weather(self, city: str) -> dict:
        if settings.OPENWEATHER_KEY:
            return self._fetch_weather_api(city)
        return self._mock_weather(city)

    def _fetch_weather_api(self, city: str) -> dict:
        try:
            url = "https://api.openweathermap.org/data/2.5/weather"
            params = {"q": city, "appid": settings.OPENWEATHER_KEY, "units": "metric"}
            import requests
            r = requests.get(url, params=params, timeout=5)
            data = r.json()
            return {
                "city": city,
                "condition": data["weather"][0]["main"],
                "description": data["weather"][0]["description"],
                "rainfall_mm": data.get("rain", {}).get("1h", 0.0),
                "wind_speed": data["wind"]["speed"],
                "visibility_m": data.get("visibility", 10000),
                "humidity": data["main"]["humidity"],
                "temp_c": data["main"]["temp"],
            }
        except Exception as e:
            log.error("Weather API failed", error=str(e))
            return self._mock_weather(city)

    def _mock_weather(self, city: str) -> dict:
        """Deterministic mock based on city name for testing."""
        if "chennai" in city.lower():
            return {
                "city": city, "condition": "Rain", "description": "heavy intensity rain",
                "rainfall_mm": 85.0, "wind_speed": 12.5, "visibility_m": 1500,
                "humidity": 95, "temp_c": 26.2,
            }
        return {
            "city": city, "condition": "Clear", "description": "clear sky",
            "rainfall_mm": 0.0, "wind_speed": 4.0, "visibility_m": 10000,
            "humidity": 60, "temp_c": 30.0,
        }

    def _get_traffic_index(self, region: str) -> float:
        """0 = free flow, 1 = gridlock. Real impl calls Google Maps Traffic layer."""
        if "chennai" in region.lower():
            return 0.78
        return 0.25

    def _build_features(self, weather: dict, traffic: float, packing_score: float = 0.5) -> list:
        return [[
            weather.get("rainfall_mm", 0) / 100,
            1 - (weather.get("visibility_m", 10000) / 10000),
            weather.get("wind_speed", 0) / 30,
            traffic,
            weather.get("humidity", 60) / 100,
            packing_score,
        ]]

    def _predict_delay(self, features: list) -> float:
        if self.delay_model:
            try:
                return float(self.delay_model.predict_proba(features)[0][1])
            except Exception:
                pass
        # Heuristic fallback
        rain = features[0][0]
        traffic = features[0][3]
        packing = features[0][5]
        return min(0.99, rain * 0.5 + traffic * 0.3 + packing * 0.2)

    def _detect_anomaly(self, features: list) -> bool:
        if self.anomaly_model:
            try:
                # Returns 1 for normal, -1 for anomaly
                prediction = self.anomaly_model.predict(features)[0]
                return bool(prediction == -1)
            except Exception as e:
                log.error("Anomaly detection failed", error=str(e))
        return features[0][0] > 0.7  # rainfall > 70mm

    def _compute_severity(self, weather: dict, traffic: float, delay_prob: float, packing_score: float) -> float:
        rain_score = min(1.0, weather.get("rainfall_mm", 0) / 100)
        vis_score = 1 - min(1.0, weather.get("visibility_m", 10000) / 10000)
        return 0.3 * rain_score + 0.3 * traffic + 0.2 * delay_prob + 0.2 * packing_score

    def _classify(self, severity: float) -> str:
        if severity >= RISK_THRESHOLDS["critical"]:
            return "critical"
        elif severity >= RISK_THRESHOLDS["high"]:
            return "high"
        elif severity >= RISK_THRESHOLDS["moderate"]:
            return "moderate"
        return "low"

    def _classify_event_type(self, weather: dict) -> str:
        condition = weather.get("condition", "").lower()
        if "rain" in condition or weather.get("rainfall_mm", 0) > 20:
            return "heavy_rainfall"
        if "storm" in condition or "thunder" in condition:
            return "storm"
        if "fog" in condition or weather.get("visibility_m", 10000) < 1000:
            return "low_visibility"
        return "normal"

    def _recommend(self, risk_level: str) -> str:
        return {
            "critical": "IMMEDIATE: Reroute all shipments, hold at origin where possible, alert all customers",
            "high": "URGENT: Evaluate alternate routes, preemptive customer notification",
            "moderate": "CAUTION: Monitor closely, prepare contingency routes",
            "low": "NORMAL: Continue standard operations",
        }.get(risk_level, "Monitor situation")

    async def poll_risks_async(self) -> dict | None:
        """Called by AGI Core background monitor."""
        regions = ["Chennai", "Mumbai", "Delhi", "Bangalore", " हैदराबाद"]
        for region in regions:
            try:
                result = self.risk_assess(region)
                if result["severity"] > 0.7:
                    return {**result, "active_shipments": 34}  # In prod, query DB
            except Exception as e:
                log.error("Risk poll failed", region=region, error=str(e))
        return None

    def recalculate_shipment_risk(self, shipment_id: str, region: str, packing_score: float = 0.5) -> dict:
        log.info("Recalculating risk for shipment", shipment_id=shipment_id, region=region)
        return self.risk_assess(region=region, shipment_ids=[shipment_id], packing_score=packing_score)
