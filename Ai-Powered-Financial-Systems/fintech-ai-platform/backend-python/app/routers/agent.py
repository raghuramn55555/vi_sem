"""
Agent Router — Agentic Transaction Monitor

POST /agent/analyze
  Accepts a transaction payload, runs it through the LangGraph ReAct agent,
  and returns a structured XAI fraud decision.
"""

from fastapi import APIRouter, HTTPException
from app.services.agent_monitor import TransactionRequest, FraudAnalysisResponse, run_agent_analysis

router = APIRouter()


@router.post("/analyze", response_model=FraudAnalysisResponse)
async def analyze_transaction(transaction: TransactionRequest):
    """
    Agentic fraud analysis endpoint.

    The LangGraph ReAct agent dynamically selects which tools to invoke
    (velocity check, merchant risk, location anomaly) based on the
    transaction signals, then returns a structured XAI decision.
    """
    try:
        return await run_agent_analysis(transaction)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/status")
async def status():
    return {"status": "Agentic monitor active", "endpoint": "POST /agent/analyze"}
