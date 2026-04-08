"""
XAI Engine — Explainable AI Fraud Scoring

Uses a scikit-learn IsolationForest (anomaly detection) as the base model,
with SHAP values to generate per-feature explanations.

In production, swap IsolationForest for your trained fraud model.
SHAP works with any sklearn-compatible estimator.
"""

import shap
import numpy as np
from sklearn.ensemble import IsolationForest

# ── Toy feature extractor ──────────────────────────────────────────────────
# In production, these features come from the user's historical profile
# stored in MongoDB/PostgreSQL, enriched with real-time signals.

FEATURE_NAMES = [
    "amount_normalized",
    "location_risk_score",
    "merchant_trust_score",
    "velocity_score",
    "device_fingerprint_match",
]


def extract_features(transaction: dict) -> np.ndarray:
    """
    Convert a raw transaction dict into a numeric feature vector.
    Replace this with your real feature engineering pipeline.
    """
    # Placeholder: random features for scaffolding
    # TODO: replace with real feature extraction from user profile
    rng = np.random.default_rng(seed=hash(transaction["id"]) % (2**32))
    return rng.random(size=(1, len(FEATURE_NAMES)))


async def analyze_transaction(transaction: dict) -> dict:
    """
    Run the transaction through the anomaly detector and generate
    SHAP-based XAI factor weights.

    Returns a dict matching the frontend Transaction type.
    """
    features = extract_features(transaction)

    # Train a tiny model on synthetic "normal" data for demo purposes
    # In production: load a pre-trained, persisted model
    normal_data = np.random.default_rng(42).random(size=(200, len(FEATURE_NAMES)))
    model = IsolationForest(contamination=0.1, random_state=42)
    model.fit(normal_data)

    # Anomaly score: -1 = anomaly, 1 = normal
    raw_score = model.decision_function(features)[0]
    is_anomaly = model.predict(features)[0] == -1

    # SHAP explanation
    explainer = shap.Explainer(model, normal_data)
    shap_values = explainer(features)
    raw_weights = np.abs(shap_values.values[0])

    # Normalize weights to 0–100 range
    max_w = raw_weights.max() or 1.0
    normalized = (raw_weights / max_w * 100).tolist()

    # Build XAI factors
    xai_factors = [
        {
            "label": name.replace("_", " ").title(),
            "weight": round(w),
            "risk": "high" if w > 66 else "medium" if w > 33 else "low",
        }
        for name, w in zip(FEATURE_NAMES, normalized)
    ]

    # Map anomaly score to a decision
    confidence = min(100, int(abs(raw_score) * 200))
    if is_anomaly and confidence > 80:
        decision = "blocked"
    elif is_anomaly:
        decision = "flagged"
    else:
        decision = "approved"

    return {
        **transaction,
        "decision": decision,
        "confidence": confidence,
        "xaiFactors": xai_factors,
        "summary": (
            "Transaction flagged as anomalous by the isolation forest model. "
            "See factor weights for details."
            if is_anomaly
            else "Transaction matches expected behavioral patterns."
        ),
    }
