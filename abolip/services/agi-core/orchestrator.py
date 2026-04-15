import asyncio
import structlog
from typing import Any
from langchain_openai import ChatOpenAI
from langchain.agents import AgentExecutor, create_structured_chat_agent
from langchain.memory import ConversationSummaryBufferMemory
from langchain import hub

from config import get_settings
from memory.vector_store import VectorMemory
from memory.short_term import ShortTermMemory
from memory.postgres_store import DecisionStore
from agents.logistics_strategy_agent import LogisticsStrategyAgent
from agents.inventory_intelligence_agent import InventoryIntelligenceAgent
from agents.risk_management_agent import RiskManagementAgent
from agents.business_optimization_agent import BusinessOptimizationAgent
from agents.communication_agent import CommunicationAgent
from simulation.digital_twin import DigitalTwinSimulator

settings = get_settings()
log = structlog.get_logger()


class AGICoreOrchestrator:
    """
    Central Brain: Perceive → Plan → Delegate → Monitor → Evaluate → Store → Learn
    """

    def __init__(self):
        if settings.OPENAI_API_KEY.startswith("sk-mock"):
            from langchain_community.chat_models.fake import FakeListChatModel
            self.llm = FakeListChatModel(responses=["""
                {
                    "action": "reroute",
                    "route_id": "gmaps_0",
                    "cost_delta": 450,
                    "confidence": 0.88,
                    "notify_customers": true,
                    "affected_customers": [],
                    "message": "Assigned driver Rajesh K. Rerouting due to weather risk.",
                    "assigned_driver_id": "d-001"
                }
            """])
        else:
            self.llm = ChatOpenAI(
                model=settings.OPENAI_MODEL,
                temperature=settings.OPENAI_TEMPERATURE,
                api_key=settings.OPENAI_API_KEY,
            )
        self.vector_memory = VectorMemory()
        self.stm = ShortTermMemory()
        self.decision_store = DecisionStore()
        self.simulator = DigitalTwinSimulator()

        # Specialized agents
        self.logistics_agent = LogisticsStrategyAgent()
        self.inventory_agent = InventoryIntelligenceAgent()
        self.risk_agent = RiskManagementAgent()
        self.business_agent = BusinessOptimizationAgent()
        self.comm_agent = CommunicationAgent()

        # LangChain agent with all tools
        self.tools = (
            self.logistics_agent.get_tools()
            + self.inventory_agent.get_tools()
            + self.risk_agent.get_tools()
            + self.business_agent.get_tools()
            + self.comm_agent.get_tools()
        )
        prompt = hub.pull("hwchase17/structured-chat-agent")
        agent = create_structured_chat_agent(self.llm, self.tools, prompt)
        self.executor = AgentExecutor(
            agent=agent,
            tools=self.tools,
            memory=ConversationSummaryBufferMemory(
                llm=self.llm, max_token_limit=3000, memory_key="chat_history", return_messages=True
            ),
            max_iterations=settings.AGENT_MAX_ITERATIONS,
            verbose=True,
            handle_parsing_errors=True,
        )

        self._monitoring_task = None

    async def start(self):
        self._monitoring_task = asyncio.create_task(self._background_monitor())
        log.info("AGI background monitoring started")

    async def shutdown(self):
        if self._monitoring_task:
            self._monitoring_task.cancel()

    # ─── Core Decision Loop ────────────────────────────────────────────────────

    async def process_objective(self, objective: str, context: dict) -> dict:
        """
        Full cognitive loop: PERCEIVE → PLAN → DELEGATE → EVALUATE → STORE → LEARN
        """
        log.info("AGI processing objective", objective=objective)

        # 1. PERCEIVE — retrieve semantic memory
        past_cases = await self.vector_memory.search(objective, top_k=3)
        self.stm.set_active_context(context.get("session_id", "global"), context)

        # 2. PLAN — GPT-4o reasons over the objective
        prompt = self._build_strategic_prompt(objective, context, past_cases)

        # 3. DELEGATE — LangChain routes tasks to agents via tool calls
        result = await asyncio.get_event_loop().run_in_executor(
            None, lambda: self.executor.invoke({"input": prompt})
        )
        reasoning_trace = result.get("output", "")

        # 4. SIMULATE — run digital twin before final decision
        candidate_routes = context.get("candidate_routes", [])
        sim_results = []
        if candidate_routes:
            sim_results = self.simulator.run_scenarios(candidate_routes, context)

        # 5. EVALUATE — score and select best strategy
        decision = self._select_strategy(reasoning_trace, sim_results, context)

        # 6. STORE — persist to PostgreSQL + FAISS
        decision_record = await self.decision_store.save({
            "trigger_event": context.get("trigger_event", "manual"),
            "business_objective": objective,
            "context": context,
            "selected_strategy": decision,
            "confidence_score": decision.get("confidence", 0.0),
            "reasoning_trace": reasoning_trace,
            "agents_involved": ["logistics", "inventory", "risk", "business"],
            "simulation_results": sim_results,
        })
        await self.vector_memory.add(objective, decision_record)

        # 7. COMMUNICATE — notify relevant parties
        if decision.get("notify_customers"):
            await self.comm_agent.notify_customers(
                decision["affected_customers"], decision["message"]
            )

        log.info("Decision complete", decision_id=str(decision_record.get("id")))
        return {"decision": decision, "reasoning": reasoning_trace, "simulations": sim_results}

    def _build_strategic_prompt(self, objective: str, context: dict, memory: list) -> str:
        memory_text = "\n".join([
            f"- [{c['similarity']:.2f}] {c['decision'].get('business_objective', '')}: "
            f"Strategy={c['decision'].get('selected_strategy', {}).get('action', 'N/A')}"
            for c in memory
        ])
        return f"""
You are ABOLIP — an AGI-level autonomous logistics intelligence system.

BUSINESS OBJECTIVE: {objective}

CURRENT OPERATIONAL CONTEXT:
- Region: {context.get('region', 'Unknown')}
- Active Shipments: {context.get('active_shipments', 0)}
- Weather Severity: {context.get('weather_severity', 0.0)}/1.0
- Traffic Index: {context.get('traffic_index', 0.0)}/1.0
- Time Pressure: {context.get('time_pressure', 'normal')}

SIMILAR PAST DECISIONS (from memory):
{memory_text if memory_text else "No similar cases found."}

YOUR TASK:
1. If this is a new order: Use 'assign_driver' to select best driver.
2. Use 'risk_assess' to evaluate current threats (Weather, traffic, packing).
3. Use 'optimize_route' to find top alternative routes.
4. Use 'score_business_impact' to evaluate each route's profit impact.
5. If driver is assigned, use 'notify_driver' to send details to driver.
6. Select the optimal strategy with confidence score (0-1).
7. Provide clear reasoning for your decision.

Output your final decision as JSON with keys:
action, route_id, cost_delta, confidence, notify_customers, affected_customers, message, assigned_driver_id
"""

    def _select_strategy(self, reasoning: str, simulations: list, context: dict) -> dict:
        """Select best strategy from simulation results, weighted by business impact."""
        if not simulations:
            return {"action": "monitor", "confidence": 0.5, "notify_customers": False}

        # Sort by simulation score (already ranked by digital twin)
        best = simulations[0]
        return {
            "action": "reroute",
            "route_id": best.get("route_id"),
            "route_name": best.get("route"),
            "expected_delay_min": best.get("expected_delay_min"),
            "expected_cost": best.get("expected_cost"),
            "delay_probability": best.get("delay_probability"),
            "confidence": best.get("simulation_score", 0.75),
            "notify_customers": True,
            "affected_customers": context.get("affected_customers", []),
            "message": (
                f"Your delivery is being rerouted via {best.get('route')} due to adverse "
                f"weather conditions. New ETA: {best.get('expected_delay_min', 0)} minutes later than original."
            ),
        }

    # ─── Background Monitoring ─────────────────────────────────────────────────

    async def _background_monitor(self):
        """Continuously poll for risk triggers every 60 seconds."""
        while True:
            try:
                await asyncio.sleep(60)
                risk_data = await self.risk_agent.poll_risks_async()
                if risk_data and risk_data.get("severity", 0) > 0.7:
                    log.warning("High risk detected, activating AGI loop", risk=risk_data)
                    context = {
                        "trigger_event": "auto_risk_detection",
                        "region": risk_data.get("region"),
                        "weather_severity": risk_data.get("weather_severity", 0),
                        "traffic_index": risk_data.get("traffic_index", 0),
                        "active_shipments": risk_data.get("active_shipments", 0),
                    }
                    # Trigger the AGI loop to dynamically handle this risk condition via recalculation and reroute
                    await self.process_objective(
                        f"Mitigate delivery risk in {risk_data.get('region')} "
                        f"due to {risk_data.get('event_type')}",
                        context,
                    )
            except asyncio.CancelledError:
                break
            except Exception as e:
                log.error("Background monitor error", error=str(e))
