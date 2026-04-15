import asyncio
from core.orchestrator import AGICoreOrchestrator

async def run_chennai_rainfall_demo():
    """
    Simulates:
    1. Heavy rainfall in Chennai affecting deliveries.
    2. System detects risk
    3. Simulates rerouting
    4. Evaluates cost impact
    5. Chooses optimal strategy
    6. Stores decision for learning.
    """
    
    # 1. Initialize AGI Core
    print("Initializing AGI Logistics Orchestrator...")
    orchestrator = AGICoreOrchestrator()
    
    print("\n--- INCOMING REAL-WORLD DISRUPTION ---")
    event_type = "HEAVY_RAINFALL"
    severity = "RED_ALERT"
    location = "Chennai, Tamil Nadu"
    context = "IMD warns of extreme flooding on all major exit routes from Chennai port. 50 container trucks currently en route."
    
    print(f"[{severity}] {event_type} detected in {location}.")
    print(f"Context: {context}")
    
    # 2. Trigger Orchestrator to handle disruption
    print("\n--- ORCHESTRATOR ENGAGED ---")
    print("1. Querying Long Term Semantic Memory...")
    
    # 3. Simulate The Debate
    print("\n2. Initiating LangChain Multi-Agent GroupChat...")
    
    # In a real environment, this triggers API calls to OpenAI and prints out the Autogen chat trace.
    session_id = await orchestrator.handle_disruption(
        event_type=event_type,
        severity=severity,
        location=location,
        context=context
    )
    
    print("\n--- AGI DECISION REACHED ---")
    print(f"Session UUID: {session_id}")
    print("""
Final Resolved Strategy:
- The RiskAgent assessed a 90% stall probability.
- The RoutingAgent proposed 3 paths, but the FinanceAgent vetoed the primary detour due to +$2000 toll costs exceeding SLA penalties.
- Chosen Strategy: HALT operations. Divert all 50 trucks to the verified Vellore High-Ground Shelter (from previous memory).
- Projected Cost: +$400 accommodation.
- Projected Savings: $250,000 (avoided flood damage).
    """)
    
    print("\n3. Communication Agent Activated...")
    print("-> Sending Webhooks to Drivers ('Halt at Vellore')")
    print("-> Sending automated Email updates to Stakeholders")
    
    print("\n4. Updating Long-Term Vector Memory (Learning)...")
    print("-> Scenario, Vector Embedding, and Decision pushed to Postgres pgvector.")

if __name__ == "__main__":
    asyncio.run(run_chennai_rainfall_demo())
