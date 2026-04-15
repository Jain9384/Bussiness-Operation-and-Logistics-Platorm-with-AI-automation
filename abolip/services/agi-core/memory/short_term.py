import json
import structlog
from datetime import timedelta
from config import get_settings

settings = get_settings()
log = structlog.get_logger()


class ShortTermMemory:
    """
    Short-Term Memory using Redis.
    Stores active decisions, current shipment context, real-time operational state.
    """

    DEFAULT_TTL = 3600  # 1 hour

    def __init__(self):
        self._client = None

    def _get_client(self):
        if self._client is None:
            import redis
            self._client = redis.Redis.from_url(settings.REDIS_URL, decode_responses=True)
        return self._client

    def set_active_context(self, session_id: str, data: dict, ttl: int = DEFAULT_TTL):
        try:
            self._get_client().setex(
                f"ctx:{session_id}", ttl, json.dumps(data, default=str)
            )
        except Exception as e:
            log.error("STM set failed", error=str(e))

    def get_active_context(self, session_id: str) -> dict:
        try:
            raw = self._get_client().get(f"ctx:{session_id}")
            return json.loads(raw) if raw else {}
        except Exception:
            return {}

    def set_decision(self, decision_id: str, data: dict, ttl: int = DEFAULT_TTL):
        try:
            self._get_client().setex(
                f"decision:{decision_id}", ttl, json.dumps(data, default=str)
            )
        except Exception as e:
            log.error("STM decision set failed", error=str(e))

    def get_decision(self, decision_id: str) -> dict:
        try:
            raw = self._get_client().get(f"decision:{decision_id}")
            return json.loads(raw) if raw else {}
        except Exception:
            return {}

    def update_ops_state(self, state: dict):
        try:
            self._get_client().hset("ops:state", mapping={
                k: json.dumps(v, default=str) if isinstance(v, (dict, list)) else str(v)
                for k, v in state.items()
            })
        except Exception as e:
            log.error("Ops state update failed", error=str(e))

    def get_ops_state(self) -> dict:
        try:
            raw = self._get_client().hgetall("ops:state")
            result = {}
            for k, v in raw.items():
                try:
                    result[k] = json.loads(v)
                except Exception:
                    result[k] = v
            return result
        except Exception:
            return {}

    def publish_alert(self, channel: str, message: dict):
        try:
            self._get_client().publish(channel, json.dumps(message, default=str))
        except Exception as e:
            log.error("Publish failed", error=str(e))

    def cache_route(self, key: str, data: dict, ttl: int = 300):
        try:
            self._get_client().setex(f"route:{key}", ttl, json.dumps(data, default=str))
        except Exception as e:
            log.error("Route cache set failed", error=str(e))

    def get_cached_route(self, key: str) -> dict | None:
        try:
            raw = self._get_client().get(f"route:{key}")
            return json.loads(raw) if raw else None
        except Exception:
            return None
