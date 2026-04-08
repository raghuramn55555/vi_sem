"""
Fraud Router — XAI Scoring + Transaction Feed Endpoints
"""

from fastapi import APIRouter
from pydantic import BaseModel
from app.services.xai_engine import analyze_transaction
import random
import uuid
from datetime import datetime, timezone

router = APIRouter()

# ── Demo transaction pool for the live feed ────────────────────────────────
_DEMO_MERCHANTS = [
    ("Amazon Web Services", "Cloud Services", "Seattle, WA", 4200.0),
    ("Unknown Vendor — Lagos, NG", "Wire Transfer", "Lagos, Nigeria", 18500.0),
    ("Whole Foods Market", "Groceries", "Austin, TX", 127.43),
    ("Crypto Exchange XYZ", "Cryptocurrency", "Online", 9800.0),
    ("Delta Airlines", "Travel", "Atlanta, GA", 1340.0),
    ("Starbucks", "Food & Beverage", "New York, NY", 8.75),
    ("Netflix", "Subscription", "Online", 15.99),
    ("Shell Gas Station", "Fuel", "Houston, TX", 62.40),
    ("CryptoSwap Offshore", "Cryptocurrency", "Unknown", 45000.0),
    ("Apple Store", "Electronics", "San Francisco, CA", 1299.0),
]


class TransactionInput(BaseModel):
    id: str
    merchant: str
    amount: float
    currency: str
    location: str
    category: str
    user_id: str


@router.post("/analyze")
async def analyze(transaction: TransactionInput):
    """Analyze a single transaction and return an XAI-enriched decision."""
    result = await analyze_transaction(transaction.model_dump())
    return result


@router.get("/demo-transaction")
async def get_demo_transaction():
    """
    Returns a randomly generated transaction for the live demo feed.
    The Node.js layer calls this on an interval and broadcasts via Socket.io.
    """
    merchant, category, location, base_amount = random.choice(_DEMO_MERCHANTS)
    amount = round(base_amount * random.uniform(0.85, 1.15), 2)
    txn = {
        "id": f"txn_{uuid.uuid4().hex[:8]}",
        "merchant": merchant,
        "amount": amount,
        "currency": "USD",
        "location": location,
        "category": category,
        "user_id": "demo_user",
    }
    result = await analyze_transaction(txn)
    result["timestamp"] = datetime.now(timezone.utc).isoformat()
    return result


@router.get("/transactions")
async def list_transactions():
    """
    Returns a list of pre-analyzed demo transactions for the initial dashboard load.
    In production, this queries Supabase for real transaction history.
    """
    results = []
    for merchant, category, location, amount in _DEMO_MERCHANTS[:6]:
        txn = {
            "id": f"txn_{uuid.uuid4().hex[:8]}",
            "merchant": merchant,
            "amount": round(amount, 2),
            "currency": "USD",
            "location": location,
            "category": category,
            "user_id": "demo_user",
        }
        result = await analyze_transaction(txn)
        result["timestamp"] = datetime.now(timezone.utc).isoformat()
        results.append(result)
    return results
