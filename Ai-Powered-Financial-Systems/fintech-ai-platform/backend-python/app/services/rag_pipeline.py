"""
RAG Pipeline — Retrieval-Augmented Generation for the Fiduciary Advisor

Architecture:
  1. Documents (PDFs / text) are ingested and chunked
  2. Chunks are embedded and stored in ChromaDB
  3. On each user query:
     a. Query is embedded and top-k relevant chunks are retrieved
     b. Retrieved chunks + query are passed to the LLM with a strict prompt
     c. LLM MUST cite sources or respond with the fallback phrase
     d. Citations are extracted and returned alongside the reply

Key design decision — hallucination prevention:
  The system prompt explicitly forbids the LLM from answering outside
  the retrieved context. If context is insufficient, it must output
  the exact fallback string defined in FALLBACK_RESPONSE.
"""

import os
from typing import AsyncGenerator
from pathlib import Path

from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough
from dotenv import load_dotenv

load_dotenv()

# ── Constants ──────────────────────────────────────────────────────────────

CHROMA_PERSIST_DIR = "./chroma_db"
COLLECTION_NAME = "financial_documents"
CHUNK_SIZE = 800
CHUNK_OVERLAP = 120
TOP_K_RESULTS = 4

# The exact phrase the LLM must output when it cannot answer from context.
# The frontend detects this string and renders a special "needs human" UI.
FALLBACK_RESPONSE = "I require human advisor verification for this."

# ── System Prompt ──────────────────────────────────────────────────────────
# Strict grounding: the LLM is forbidden from using prior knowledge.
# Every factual claim must be traceable to a retrieved document chunk.

SYSTEM_PROMPT = """You are a fiduciary AI financial advisor operating under strict constraints.

RULES YOU MUST FOLLOW WITHOUT EXCEPTION:
1. You may ONLY use information from the CONTEXT provided below to answer questions.
2. For every factual claim, you MUST add an inline citation in the format [Source: <document_name>, p.<page>].
3. If the context does not contain enough information to answer confidently, you MUST respond with EXACTLY this phrase and nothing else:
   "I require human advisor verification for this."
4. Never speculate, extrapolate, or use knowledge outside the provided context.
5. Never fabricate citations or page numbers.

CONTEXT:
{context}
"""

# ── Embedding + Vector Store ───────────────────────────────────────────────

def get_embeddings() -> OpenAIEmbeddings:
    return OpenAIEmbeddings(
        model="text-embedding-3-small",
        openai_api_key=os.getenv("OPENAI_API_KEY"),
    )


def get_vector_store() -> Chroma:
    """Load or create the ChromaDB vector store."""
    return Chroma(
        collection_name=COLLECTION_NAME,
        embedding_function=get_embeddings(),
        persist_directory=CHROMA_PERSIST_DIR,
    )


# ── Document Ingestion ─────────────────────────────────────────────────────

def ingest_document(file_path: str) -> int:
    """
    Load a PDF or text file, chunk it, embed it, and store in ChromaDB.
    Returns the number of chunks stored.

    Called by the POST /advisor/upload endpoint.
    """
    path = Path(file_path)

    # Select loader based on file type
    if path.suffix.lower() == ".pdf":
        loader = PyPDFLoader(file_path)
    else:
        loader = TextLoader(file_path, encoding="utf-8")

    raw_docs: list[Document] = loader.load()

    # Attach source metadata so citations can reference the filename + page
    for doc in raw_docs:
        doc.metadata.setdefault("source", path.name)

    # Chunk with overlap to preserve context across boundaries
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=["\n\n", "\n", ". ", " "],
    )
    chunks = splitter.split_documents(raw_docs)

    # Persist to ChromaDB
    store = get_vector_store()
    store.add_documents(chunks)

    return len(chunks)


# ── Retrieval Chain ────────────────────────────────────────────────────────

def format_docs_with_citations(docs: list[Document]) -> str:
    """
    Format retrieved chunks into a numbered context block.
    Each chunk includes its source filename and page number so the LLM
    can produce accurate inline citations.
    """
    formatted = []
    for i, doc in enumerate(docs, 1):
        source = doc.metadata.get("source", "Unknown Document")
        page = doc.metadata.get("page", "N/A")
        formatted.append(
            f"[{i}] Source: {source}, Page: {page}\n{doc.page_content}"
        )
    return "\n\n---\n\n".join(formatted)


def build_rag_chain(store: Chroma):
    """
    Construct the LangChain RAG chain.

    Flow: query → retriever → format_docs → prompt → LLM → string output
    """
    llm = ChatOpenAI(
        model="gpt-4o-mini",
        temperature=0,  # Zero temp = deterministic, no creative hallucination
        openai_api_key=os.getenv("OPENAI_API_KEY"),
    )

    retriever = store.as_retriever(
        search_type="mmr",  # Max Marginal Relevance — diverse, non-redundant results
        search_kwargs={"k": TOP_K_RESULTS},
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", SYSTEM_PROMPT),
        ("human", "{question}"),
    ])

    chain = (
        {
            "context": retriever | format_docs_with_citations,
            "question": RunnablePassthrough(),
        }
        | prompt
        | llm
        | StrOutputParser()
    )

    return chain, retriever


# ── Public API ─────────────────────────────────────────────────────────────

async def query_advisor(
    question: str,
    chat_history: list[dict],
) -> dict:
    """
    Run a user question through the RAG pipeline.

    Returns:
      {
        "reply": str,               # LLM response (may be FALLBACK_RESPONSE)
        "citations": list[dict],    # [{source, page, snippet}]
        "needs_human": bool,        # True if fallback was triggered
      }
    """
    store = get_vector_store()
    chain, retriever = build_rag_chain(store)

    # Retrieve source docs for citation extraction
    source_docs: list[Document] = retriever.invoke(question)

    # Run the chain
    reply: str = await chain.ainvoke(question)

    # Build structured citation list from retrieved docs
    citations = [
        {
            "source": doc.metadata.get("source", "Unknown"),
            "page": doc.metadata.get("page", "N/A"),
            "snippet": doc.page_content[:200] + "...",
        }
        for doc in source_docs
    ]

    needs_human = FALLBACK_RESPONSE in reply

    return {
        "reply": reply,
        "citations": citations if not needs_human else [],
        "needs_human": needs_human,
    }
