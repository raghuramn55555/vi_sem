"""
Agentic Transaction Monitor
===========================
A LangGraph-powered ReAct agent that dynamically selects and invokes
fraud-detection tools based on transaction signals, then synthesises
a structured XAI response.

Tools (mocked):
  - get_user_spending_velocity  → avg tx/day + avg amount
  - check_merchant_risk_score   → 0-10 risk score
  - check_location_anomaly      → anomaly flag + description
"""

import json
import os
from pydantic import BaseModel, Field
from typing import List, Optional

from langchain_core.tools import tool
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage
from langgraph.prebuilt import create_react_agent


# ── Pydantic Models ────────────────────────────────────────────────────────

class TransactionRequest(BaseModel):
    transaction_id: str
    user_id: str
    amount: float
    merchant_name: str
    location: str
    timestamp: str


class ExplainabilityFactor(BaseModel):
    factor: str
    weight: int
    description: str


class FraudAnalysisResponse(BaseModel):
    transaction_id: str
    status: str = Field(description="APPROVED, FLAGGED, or BLOCKED")
    risk_score: int
    explainability_factors: List[ExplainabilityFactor]
    agent_reasoning_log: str


# ── LangChain Tools ────────────────────────────────────────────────────────

@tool
def get_user_spending_velocity(user_id: str) -> str:
    """Fetches the user's average transactions per day and average ticket size."""
    return json.dumps({"avg_daily_tx": 2, "avg_amount": 45.50})


@tool
def check_merchant_risk_score(merchant_name: str) -> str:
    """Returns a risk score (0-10) for a given merchant. 10 is highest risk."""
    high_risk_merchants = ["CryptoSwap Offshore", "Unknown Shell Corp", "Unknown Vendor"]
    score = 9 if any(h in merchant_name for h in high_risk_merchants) else 2
    return json.dumps({"merchant": merchant_name, "risk_score": score})


@tool
def check_location_anomaly(user_id: str, transaction_location: str) -> str:
    """Checks if the transaction location matches the user's primary residence."""
    home_location = "New York, USA"
    is_anomaly = transaction_location.lower() != home_location.lower()
    return json.dumps({"home_location": home_location, "is_anomaly": is_anomaly})


_tools = [get_user_spending_velocity, check_merchant_risk_score, check_location_anomaly]

# ── Singleton Agent ────────────────────────────────────────────────────────

_agent = None

_SYSTEM_PROMPT = """
You are a highly secure, autonomous FinTech transaction monitor.
Analyze the incoming transaction details. You have access to tools to check spending velocity, merchant risk, and location anomalies.
Use these tools ONLY when necessary based on the transaction signals.

CRITICAL: You must output your final decision STRICTLY as a raw JSON object matching this schema, with NO markdown formatting, NO backticks, and NO conversational text:
{
  "transaction_id": "<id>",
  "status": "APPROVED" | "FLAGGED" | "BLOCKED",
  "risk_score": <0-100>,
  "explainability_factors": [{"factor": "<name>", "weight": <0-100>, "description": "<reason>"}],
  "agent_reasoning_log": "<brief summary of tool outputs and decision>"
}
"""


def get_agent():
    """Lazily initializes and returns the LangGraph ReAct agent."""
    global _agent
    if _agent is None:
        llm = ChatOpenAI(model="gpt-4o", temperature=0)
        _agent = create_react_agent(llm, _tools, state_modifier=_SYSTEM_PROMPT)
        print("🤖 LangGraph agent initialized.")
    return _agent


# ── Public API ─────────────────────────────────────────────────────────────

async def run_agent_analysis(transaction: TransactionRequest) -> FraudAnalysisResponse:
    """
    Run a transaction through the LangGraph ReAct agent.
    Returns a structured FraudAnalysisResponse.
    """
    agent = get_agent()

    message_content = f"""
Evaluate this transaction:
ID: {transaction.transaction_id}
User: {transaction.user_id}
Amount: ${transaction.amount}
Merchant: {transaction.merchant_name}
Location: {transaction.location}
Time: {transaction.timestamp}
"""

    result = agent.invoke({"messages": [HumanMessage(content=message_content)]})
    final_message = result["messages"][-1].content

    try:
        parsed = json.loads(final_message)
        return FraudAnalysisResponse(**parsed)
    except (json.JSONDecodeError, ValueError) as e:
        print(f"⚠️ JSON parse error: {e}. Raw: {final_message}")
        return FraudAnalysisResponse(
            transaction_id=transaction.transaction_id,
            status="FLAGGED",
            risk_score=75,
            explainability_factors=[
                ExplainabilityFactor(
                    factor="System Safety Fallback",
                    weight=100,
                    description="AI returned malformed response. Flagged for human review.",
                )
            ],
            agent_reasoning_log="Fallback triggered due to invalid LLM output structure.",
        )
