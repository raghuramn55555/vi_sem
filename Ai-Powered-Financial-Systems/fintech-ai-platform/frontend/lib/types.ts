// ─────────────────────────────────────────────
// Core domain types for the FinTech AI Platform
// ─────────────────────────────────────────────

/** AI decision outcome for a transaction or loan */
export type AIDecision = "approved" | "blocked" | "flagged" | "review";

/** A single XAI factor — the variable name + its weight (0–100) */
export interface XAIFactor {
  label: string;       // e.g. "Credit Utilization"
  weight: number;      // 0–100 — percentage contribution to the decision
  risk: "low" | "medium" | "high"; // color-coded risk tier
}

// ─────────────────────────────────────────────
// RAG Advisor types
// ─────────────────────────────────────────────

/** A single source citation returned by the RAG pipeline */
export interface Citation {
  source: string;   // filename, e.g. "Q4_Report_2025.pdf"
  page: string | number;
  snippet: string;  // short excerpt from the source chunk
}

/** A single message in the advisor chat */
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  needs_human?: boolean;  // true → show "human advisor required" banner
  timestamp: Date;
}

/** A financial transaction with an attached AI decision + explanation */
export interface Transaction {
  id: string;
  timestamp: string;
  merchant: string;
  category: string;
  amount: number;
  currency: string;
  location: string;
  decision: AIDecision;
  confidence: number;       // 0–100 — model confidence score
  xaiFactors: XAIFactor[];  // explainability breakdown
  summary: string;          // human-readable AI reasoning
}
