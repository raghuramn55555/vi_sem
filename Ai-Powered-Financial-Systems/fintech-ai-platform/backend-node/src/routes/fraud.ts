/**
 * Fraud Proxy Route
 *
 * Forwards /api/fraud/* requests to the FastAPI Python microservice.
 * PII redaction middleware has already run before requests reach here.
 */

import { Router, Request, Response } from "express";
import axios, { AxiosError } from "axios";
import { performance } from "perf_hooks";
import { supabase } from "../lib/supabase";

import rateLimit from "express-rate-limit";

const router = Router();
const PYTHON_BASE = process.env["PYTHON_SERVICE_URL"] ?? "http://localhost:8000";

// Strict rate limiting specifically for expensive AI inference endpoints
const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute window
  max: 10, // Limit each IP to 10 requests per `windowMs`
  standardHeaders: true,
  legacyHeaders: false,
  message: { detail: "Too many AI requests from this IP, please try again after a minute." }
});

function axiosDetail(err: AxiosError | Error | unknown): { status: number; detail: unknown } {
  if (err instanceof AxiosError) {
    return {
      status: err.response?.status ?? 502,
      detail: err.response?.data ?? "Fraud service unavailable.",
    };
  }
  return { status: 502, detail: "Fraud service unavailable." };
}

// ── POST /api/fraud/analyze  (static XAI engine) ──────────────────────────
router.post("/analyze", aiRateLimiter, async (req: Request, res: Response) => {
  const t0 = performance.now();
  try {
    console.log(`[fraud/analyze] Forwarding safe, PII-scrubbed data to AI Engine:`, JSON.stringify(req.body));
    const { data } = await axios.post(
      `${PYTHON_BASE}/fraud/analyze`,
      req.body,
      { headers: { "Content-Type": "application/json" }, timeout: 30_000 }
    );
    const t1 = performance.now();

    const resultData = { ...data, _telemetry: { processing_time_ms: Math.round(t1 - t0) } };

    // Supabase Integration: Insert safe AI log into PostgreSQL database
    const { error: dbError } = await supabase
      .from("ai_transaction_logs")
      .insert({
        external_id: req.body.id,
        status: data.decision || "flagged",
        confidence: data.confidence || 0,
        analysis: resultData
      });

    if (dbError) {
      console.error("[Supabase Error] Unable to persist analysis log:", dbError.message);
    } else {
      console.log(`[Supabase] Persisted analysis for ${req.body.id}`);
    }

    // Broadcast real-time event to all connected auditor dashboards
    const io = req.app.get("io");
    if (io) {
      io.emit("new_transaction_risk", resultData);
    }

    // Inject telemetry into the response for the frontend
    res.json(resultData);
  } catch (err) {
    const { status, detail } = axiosDetail(err);
    res.status(status).json({ detail });
  }
});

// ── POST /api/fraud/agent  (LangGraph agentic monitor) ────────────────────
router.post("/agent", aiRateLimiter, async (req: Request, res: Response) => {
  const t0 = performance.now();
  try {
    console.log(`[fraud/agent] Forwarding safe, PII-scrubbed data to Agentic Monitor:`, JSON.stringify(req.body));
    const { data } = await axios.post(
      `${PYTHON_BASE}/agent/analyze`,
      req.body,
      { headers: { "Content-Type": "application/json" }, timeout: 60_000 }
    );
    const t1 = performance.now();
    res.json({ ...data, _telemetry: { processing_time_ms: Math.round(t1 - t0) } });
  } catch (err) {
    const { status, detail } = axiosDetail(err);
    res.status(status).json({ detail });
  }
});

// ── GET /api/fraud/transactions (initial dashboard load) ──────────────────
router.get("/transactions", async (req: Request, res: Response) => {
  try {
    const { data } = await axios.get(
      `${PYTHON_BASE}/fraud/transactions`,
      { timeout: 60_000 }
    );
    res.json(data);
  } catch (err) {
    const { status, detail } = axiosDetail(err);
    res.status(status).json({ detail });
  }
});

// ── POST /api/fraud/feedback (Human-in-the-Loop Override) ─────────────────
router.post("/feedback", async (req: Request, res: Response) => {
  try {
    const { transaction_id, original_decision, override_decision, feedback_note } = req.body;

    // Supabase Integration: Update the "Ground Truth" directly onto the row 
    // linking Auditor wisdom to AI confidence.
    const { error: updateError } = await supabase
      .from("ai_transaction_logs")
      .update({
        feedback: {
          original_decision,
          override_decision,
          feedback_note,
          auditor_timestamp: new Date().toISOString()
        }
      })
      .eq('external_id', transaction_id);

    if (updateError) {
      console.error(`[Supabase Error] Failed to update feedback for ${transaction_id}:`, updateError.message);
      return res.status(500).json({ detail: "Failed to persist feedback to database." });
    }

    console.log(`\n[HITL -> Supabase] Permanent Auditor Feedback Saved!`);
    console.log(` ↳ Transaction: ${transaction_id}`);
    console.log(` ↳ AI Decision: ${original_decision}`);
    console.log(` ↳ Auditor Override: ${override_decision}`);
    console.log(` ↳ Notes: "${feedback_note}"\n`);

    res.json({ status: "success", detail: "Feedback permanently recorded in Supabase." });
  } catch (err) {
    res.status(500).json({ detail: "Failed to record feedback." });
  }
});

export default router;
