"""
Advisor Router — RAG Fiduciary Chat

Endpoints:
  POST /advisor/chat    — Send a message, get a grounded reply + citations
  POST /advisor/upload  — Upload a PDF/text financial document to the vector store
  DELETE /advisor/docs  — Clear the vector store (dev/admin use)
"""

import os
import shutil
import tempfile
from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel
from app.services.rag_pipeline import query_advisor, ingest_document
from app.services.pii_scrubber import scrub

router = APIRouter()


# ── Request / Response Models ──────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str   # "user" or "assistant"
    content: str

class ChatRequest(BaseModel):
    message: str
    history: list[ChatMessage] = []

class CitationItem(BaseModel):
    source: str
    page: str | int
    snippet: str

class ChatResponse(BaseModel):
    reply: str
    citations: list[CitationItem]
    needs_human: bool   # True → frontend shows "human advisor required" banner


# ── Endpoints ──────────────────────────────────────────────────────────────

@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Main RAG chat endpoint.

    Flow:
      1. Scrub PII from the user message
      2. Pass scrubbed message + history to the RAG pipeline
      3. Return grounded reply + source citations
    """
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    # PII scrub before anything touches the LLM
    clean_message = scrub(request.message)

    history = [m.model_dump() for m in request.history]

    result = await query_advisor(
        question=clean_message,
        chat_history=history,
    )

    return ChatResponse(
        reply=result["reply"],
        citations=[CitationItem(**c) for c in result["citations"]],
        needs_human=result["needs_human"],
    )


@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    """
    Upload a PDF or .txt financial report to the RAG vector store.
    The document is chunked, embedded, and persisted in ChromaDB.
    """
    allowed_types = {"application/pdf", "text/plain"}
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=415,
            detail="Only PDF and plain text files are supported.",
        )

    # Write to a temp file so PyPDFLoader can read it from disk
    suffix = ".pdf" if file.content_type == "application/pdf" else ".txt"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        content = await file.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        chunk_count = ingest_document(tmp_path)
    finally:
        os.unlink(tmp_path)  # Always clean up the temp file

    return {
        "message": f"Document '{file.filename}' ingested successfully.",
        "chunks_stored": chunk_count,
    }


@router.delete("/docs")
async def clear_documents():
    """
    Wipe the ChromaDB vector store. Dev/admin use only.
    In production, gate this behind an admin JWT.
    """
    chroma_path = "./chroma_db"
    if os.path.exists(chroma_path):
        shutil.rmtree(chroma_path)
    return {"message": "Vector store cleared."}
