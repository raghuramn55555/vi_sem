"""
FastAPI AI Microservice — Entry Point

Handles all AI/ML workloads:
  - /fraud   → XAI fraud scoring + SHAP explanations
  - /advisor → RAG-powered fiduciary chat
  - /agent   → Agentic transaction monitoring
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import fraud, advisor, agent

app = FastAPI(
    title="FinTech AI Microservice",
    version="0.1.0",
    description="AI/ML backend for the FinTech platform",
)

# Allow requests from the Next.js frontend and Node.js proxy
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:4000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(fraud.router, prefix="/fraud", tags=["Fraud & XAI"])
app.include_router(advisor.router, prefix="/advisor", tags=["RAG Advisor"])
app.include_router(agent.router, prefix="/agent", tags=["Agentic Monitor"])


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "fintech-ai-python"}
