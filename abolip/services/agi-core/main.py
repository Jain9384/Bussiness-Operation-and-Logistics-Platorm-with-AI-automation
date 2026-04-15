import time
import requests
import structlog
from pydantic import BaseModel, Field
from langchain.tools import StructuredTool
from orchestrator import AGICoreOrchestrator

log = structlog.get_logger()

EVENT_BROKER_URL = "http://localhost:5005/events/poll"
LOGISTICS_API = "http://localhost:8002/api/logistics"
INVENTORY_API = "http://localhost:8001/api/inventory"

# Mock remote tools
class RemoteAssignDriver(BaseModel):
    origin: str

class RemoteReroute(BaseModel):
    shipment_id: str

def assign_driver_remote(origin: str) -> dict:
    log.info(f"AGI Worker executing remote Logistics tool: assign_driver for {origin}")
    # Simulate API call to Logistics service, returning success
    return {"status": "success", "driver_name": "AI Auto-Assigned Driver", "ai_score": 0.98}

def reroute_remote(shipment_id: str) -> dict:
    log.info(f"AGI Worker executing remote Logistics tool: reroute for {shipment_id}")
    res = requests.post(f"{LOGISTICS_API}/{shipment_id}/reroute")
    return res.json()


def poll_events():
    """Polls Event Broker for OrderCreated tasks."""
    last_timestamp = 0
    agi = AGICoreOrchestrator()
    
    # Overwrite AGI tools to use our new Remote Microservices wrappers
    agi.tools = [
        StructuredTool.from_function(
            func=assign_driver_remote,
            name="assign_driver",
            description="Automatically assign best available driver for shipment.",
            args_schema=RemoteAssignDriver,
        ),
        StructuredTool.from_function(
            func=reroute_remote,
            name="optimize_route",
            description="Find optimal route.",
            args_schema=RemoteReroute,
        )
    ]
    
    log.info("AGI Core Event Worker Started. Polling for events...")

    while True:
        try:
            response = requests.get(f"{EVENT_BROKER_URL}?since={last_timestamp}")
            data = response.json()
            events = data.get("events", [])
            last_timestamp = data.get("current_timestamp", last_timestamp)

            for event in events:
                payload = event.get("payload", {})
                if payload.get("event") == "OrderCreated":
                    log.info("🔔 AGI Triggered by OrderCreated Event", order_id=payload.get("order_id"))
                    
                    import asyncio
                    asyncio.run(agi.process_objective(
                        "Assign driver and evaluate risk for new order.",
                        {
                            "tracking_number": payload.get("order_id"),
                            "origin": payload.get("origin"),
                            "destination": payload.get("destination")
                        }
                    ))
        except Exception as e:
            log.warning("Polling error, broker offline?", error=str(e))
        
        time.sleep(5)

if __name__ == "__main__":
    poll_events()
