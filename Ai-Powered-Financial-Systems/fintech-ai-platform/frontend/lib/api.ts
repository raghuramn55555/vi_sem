/**
 * API client for the FinTech AI Platform.
 * All requests go through the Next.js rewrite proxy → Node.js → FastAPI.
 */

import { Citation } from "./types";

const BASE = "/api";

export interface ChatPayload {
  message: string;
  history: { role: "user" | "assistant"; content: string }[];
}

export interface ChatAPIResponse {
  reply: string;
  citations: Citation[];
  needs_human: boolean;
}

/**
 * Send a message to the RAG fiduciary advisor.
 * The Node.js layer handles PII redaction before forwarding to FastAPI.
 */
export async function sendAdvisorMessage(
  payload: ChatPayload
): Promise<ChatAPIResponse> {
  const res = await fetch(`${BASE}/advisor/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.detail ?? `Request failed: ${res.status}`);
  }

  return res.json();
}

/**
 * Upload a PDF or text document to the RAG vector store.
 */
export async function uploadAdvisorDocument(file: File): Promise<{
  message: string;
  chunks_stored: number;
}> {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${BASE}/advisor/upload`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.detail ?? `Upload failed: ${res.status}`);
  }

  return res.json();
}
