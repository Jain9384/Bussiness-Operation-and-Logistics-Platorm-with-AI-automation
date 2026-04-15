import structlog
from config import get_settings

settings = get_settings()
log = structlog.get_logger()


from langchain.tools import StructuredTool
from pydantic import BaseModel, Field

class DriverNotifyInput(BaseModel):
    driver_id: str = Field(description="The ID of the assigned driver")
    driver_name: str = Field(description="The name of the assigned driver")
    shipment_details: dict = Field(description="Details including order ID, origin, destination")
    route_name: str = Field(default="Optimized Route", description="Name of the assigned route")
    risk_level: str = Field(default="low", description="Current risk level for the route")

class CommunicationAgent:
    """
    Responsible for: Customer SMS/email alerts, stakeholder reports, decision explanation logs.
    """

    def get_tools(self) -> list:
        return [
            StructuredTool.from_function(
                func=self.notify_driver,
                name="notify_driver",
                description="Send SMS/Email to driver with order, route, and risk details.",
                args_schema=DriverNotifyInput,
            ),
        ]

    def __init__(self):
        self.twilio_client = self._init_twilio()

    def _init_twilio(self):
        if settings.TWILIO_SID and settings.TWILIO_TOKEN:
            from twilio.rest import Client
            return Client(settings.TWILIO_SID, settings.TWILIO_TOKEN)
        return None

    async def notify_customers(self, customer_list: list, message: str):
        log.info("Notifying customers", count=len(customer_list))
        results = []
        for customer in customer_list:
            result = await self._send_notification(customer, message)
            results.append(result)
        return results

    async def _send_notification(self, customer: dict, message: str) -> dict:
        phone = customer.get("phone")
        name = customer.get("name", "Customer")
        personalized = f"Dear {name}, {message}"

        if self.twilio_client and phone:
            try:
                msg = self.twilio_client.messages.create(
                    body=personalized,
                    from_=settings.TWILIO_FROM,
                    to=phone,
                )
                return {"customer": name, "status": "sent", "sid": msg.sid}
            except Exception as e:
                log.error("Twilio send failed", error=str(e))

        # Fallback: log the message
        log.info("NOTIFY (mock)", customer=name, message=personalized)
        return {"customer": name, "status": "logged (no SMS configured)"}

    def generate_decision_report(self, decision: dict) -> str:
        """Generate a human-readable decision explanation."""
        strategy = decision.get("selected_strategy", {})
        return f"""
=== AGI DECISION REPORT ===
Trigger: {decision.get('trigger_event', 'N/A')}
Objective: {decision.get('business_objective', 'N/A')}
Confidence: {decision.get('confidence_score', 0):.0%}

SELECTED STRATEGY:
  Action: {strategy.get('action', 'N/A')}
  Route: {strategy.get('route_name', 'N/A')}
  Expected Delay: +{strategy.get('expected_delay_min', 0):.0f} minutes
  Expected Cost: INR {strategy.get('expected_cost', 0):,.2f}
  Delay Probability: {strategy.get('delay_probability', 0):.0%}

REASONING:
{decision.get('reasoning_trace', 'N/A')[:500]}...

Agents Involved: {', '.join(decision.get('agents_involved', []))}
=== END REPORT ===
"""

    def notify_driver(self, driver_id: str, driver_name: str, shipment_details: dict, route_name: str, risk_level: str) -> dict:
        log.info("Notifying driver", driver_name=driver_name, shipment_origin=shipment_details.get("origin"))
        message = (
            f"NEW ORDER: {shipment_details.get('tracking_number', 'Unknown')}\n"
            f"Pickup: {shipment_details.get('origin', 'TBD')} -> Drop: {shipment_details.get('destination', 'TBD')}\n"
            f"Route: {route_name}\n"
            f"Risk Level: {risk_level.upper()}\n"
            f"Please proceed to pickup."
        )
        
        # Simulate SMS/Email API call
        if self.twilio_client:
            # Here we would lookup driver phone from DB. Mocking for now.
            mock_phone = "+1234567890"
            try:
                msg = self.twilio_client.messages.create(
                    body=f"Driver {driver_name}: {message}",
                    from_=settings.TWILIO_FROM,
                    to=mock_phone,
                )
                return {"status": "success", "driver": driver_name, "message_sent": message, "sid": msg.sid}
            except Exception as e:
                log.error("Twilio driver notification failed", error=str(e))
                
        # Fallback log
        log.info("DRIVER NOTIFY (mock)", driver=driver_name, text=message)
        return {"status": "success (mock)", "driver": driver_name, "message_sent": message}
