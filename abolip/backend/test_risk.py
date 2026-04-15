import traceback
from agents.risk_management_agent import RiskManagementAgent

try:
    agent = RiskManagementAgent()
    res = agent.risk_assess('Chennai')
    print("Success:", res)
except Exception as e:
    print("Error during risk_assess:")
    print(traceback.format_exc())
