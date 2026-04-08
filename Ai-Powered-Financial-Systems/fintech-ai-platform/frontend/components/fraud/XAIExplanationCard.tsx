"use client";

import { useState, useEffect } from "react";
import { Transaction } from "@/lib/types";
import { DecisionBadge } from "./DecisionBadge";
import { XAIFactorBar } from "./XAIFactorBar";
import { DecisionRadarChart } from "./DecisionRadarChart";
import { ChevronDown, ChevronUp, ShieldAlert, Info, Loader2 } from "lucide-react";

interface XAIExplanationCardProps {
  transaction: Transaction;
}

/**
 * XAIExplanationCard — the main explainability UI unit.
 *
 * Shows:
 *  - Transaction metadata (merchant, amount, time)
 *  - AI decision badge + confidence score
 *  - Expandable XAI panel with factor bars + radar chart
 *  - Plain-language AI reasoning summary
 *
 * Collapsed by default to keep the dashboard scannable.
 */
export function XAIExplanationCard({ transaction }: XAIExplanationCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [analysis, setAnalysis] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(false);

  // HITL State
  const [feedbackState, setFeedbackState] = useState<"idle" | "submitting" | "success">("idle");
  const [overrideDecision, setOverrideDecision] = useState<Transaction["decision"]>("approved");
  const [feedbackNote, setFeedbackNote] = useState("");

  const submitFeedback = async () => {
    setFeedbackState("submitting");
    try {
      // Use existing token if possible, or grab a new one
      const authRes = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "test_user" }),
      });
      const { token } = await authRes.json();

      const response = await fetch("http://localhost:4000/api/fraud/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          transaction_id: transaction.id,
          original_decision: (analysis || transaction).decision,
          override_decision: overrideDecision,
          feedback_note: feedbackNote,
        }),
      });

      if (!response.ok) throw new Error("Failed to submit feedback");
      setFeedbackState("success");
    } catch (err) {
      console.error(err);
      setFeedbackState("idle");
    }
  };

  useEffect(() => {
    if (expanded && !analysis && !loading) {
      const analyzeTransaction = async () => {
        setLoading(true);
        try {
          // 1. Get a dummy JWT token for development (in production this comes from Auth provider)
          const authRes = await fetch("http://localhost:4000/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: "test_user" }),
          });
          const { token } = await authRes.json();

          // 2. Fetch analysis through the Node.js Gatekeeper
          let response = await fetch("http://localhost:4000/api/fraud/analyze", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
              id: transaction.id,
              merchant: transaction.merchant,
              amount: transaction.amount,
              currency: transaction.currency,
              location: transaction.location,
              category: transaction.category,
              user_id: "user_test",
            }),
          });

          // 3. Handle Token Refresh (Sprint Suggestion #1)
          if (response.status === 401) {
            console.warn("Token expired or unauthorized. Attempting refresh...");
            const refreshRes = await fetch("http://localhost:4000/api/auth/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ username: "test_user" }),
            });
            const { token: newToken } = await refreshRes.json();

            // Retry with new token
            response = await fetch("http://localhost:4000/api/fraud/analyze", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${newToken}`
              },
              body: JSON.stringify({
                id: transaction.id,
                merchant: transaction.merchant,
                amount: transaction.amount,
                currency: transaction.currency,
                location: transaction.location,
                category: transaction.category,
                user_id: "user_test",
              }),
            });
          }

          if (!response.ok) throw new Error("API error");
          const data = await response.json();
          setAnalysis(data);

          // Pre-seed the override decision with the AI's decision
          if (data && data.decision) setOverrideDecision(data.decision);

        } catch (error) {
          console.error("Failed to connect to AI Microservice:", error);
          // Fallback to static mock data if backend isn't running so UI doesn't break
          setAnalysis(transaction);
          setOverrideDecision(transaction.decision);
        } finally {
          setLoading(false);
        }
      };

      analyzeTransaction();
    }
  }, [expanded, analysis, loading, transaction]);

  const formattedAmount = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: transaction.currency,
  }).format(transaction.amount);

  const formattedTime = new Date(transaction.timestamp).toLocaleString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  // Confidence color: green > 85, amber 65–85, red < 65
  const confidenceColor =
    transaction.confidence >= 85
      ? "text-emerald-400"
      : transaction.confidence >= 65
        ? "text-amber-400"
        : "text-red-400";

  // Use dynamically fetched data if expanded, else use prop data
  const displayData = analysis || transaction;

  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-800/50 backdrop-blur-sm overflow-hidden transition-all duration-200 hover:border-slate-600/80">
      {/* ── Transaction Summary Row ── */}
      <div className="flex items-center justify-between px-5 py-4 gap-4">
        {/* Left: merchant + meta */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-slate-700 flex items-center justify-center">
            <ShieldAlert className="w-4 h-4 text-slate-400" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-100 truncate">
              {transaction.merchant}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {transaction.category} · {transaction.location} · {formattedTime}
            </p>
          </div>
        </div>

        {/* Right: amount + decision + confidence + toggle */}
        <div className="flex items-center gap-4 flex-shrink-0">
          <span className="text-sm font-bold text-slate-100">
            {formattedAmount}
          </span>
          {/* If analysis is loaded, dynamic decision shows, otherwise static shows */}
          <DecisionBadge decision={displayData.decision} />
          <span className={`text-xs font-semibold ${displayData.confidence >= 85
            ? "text-emerald-400"
            : displayData.confidence >= 65
              ? "text-amber-400"
              : "text-red-400"
            }`}>
            {displayData.confidence}% conf.
          </span>
          <button
            onClick={() => setExpanded((prev) => !prev)}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 transition-colors px-2 py-1 rounded-md hover:bg-slate-700/50"
            aria-expanded={expanded}
            aria-label="Toggle XAI explanation"
          >
            <Info className="w-3.5 h-3.5" />
            <span>Explain</span>
            {expanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* ── Expandable XAI Panel ── */}
      {expanded && (
        <div className="border-t border-slate-700/60 px-5 py-5 bg-slate-900/40">
          {loading ? (
            <div className="flex items-center justify-center py-10 px-4 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500 mr-3" />
              <span className="text-sm">Running AI logic and fetching explanation...</span>
            </div>
          ) : (
            <>
              {/* AI Reasoning Summary */}
              <div className="mb-5 p-3 rounded-lg bg-slate-700/30 border border-slate-600/30">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  AI Reasoning
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {displayData.summary}
                </p>
              </div>

              {/* Two-column layout: factor bars + radar chart */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Factor Bars */}
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                    Decision Factors
                  </p>
                  <div className="space-y-3">
                    {displayData.xaiFactors.map((factor) => (
                      <XAIFactorBar key={factor.label} factor={factor} />
                    ))}
                  </div>
                </div>

                {/* Radar Chart */}
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                    Risk Surface
                  </p>
                  <DecisionRadarChart
                    factors={displayData.xaiFactors}
                    decision={displayData.decision}
                  />
                </div>
              </div>

              {/* Added Glass-Box Agent Reasoning Log */}
              <div className="mt-6 p-3 bg-slate-800/50 rounded border border-slate-700 mb-6">
                <p className="text-xs font-mono text-slate-400 break-words">
                  <span className="text-indigo-400 font-bold">AGENT_REASONING_LOG:</span> {displayData.summary}
                </p>
              </div>

              {/* HITL Feedback Section */}
              <div className="pt-5 border-t border-slate-700/60">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-semibold text-slate-200">Auditor Review (Human-in-the-Loop)</h4>
                  {feedbackState === "success" && (
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded">
                      Ground Truth Saved
                    </span>
                  )}
                </div>

                {feedbackState !== "success" && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-400">Override AI Decision (if inaccurate):</p>
                    <div className="flex gap-2">
                      <button onClick={() => setOverrideDecision("approved")} className={`px-4 py-1.5 text-xs font-semibold rounded ${overrideDecision === "approved" ? "bg-emerald-600 text-white" : "bg-slate-700 hover:bg-slate-600 text-slate-300"} transition`}>Approve</button>
                      <button onClick={() => setOverrideDecision("review")} className={`px-4 py-1.5 text-xs font-semibold rounded ${overrideDecision === "review" ? "bg-amber-600 text-white" : "bg-slate-700 hover:bg-slate-600 text-slate-300"} transition`}>Review</button>
                      <button onClick={() => setOverrideDecision("blocked")} className={`px-4 py-1.5 text-xs font-semibold rounded ${overrideDecision === "blocked" ? "bg-red-600 text-white" : "bg-slate-700 hover:bg-slate-600 text-slate-300"} transition`}>Block</button>
                    </div>
                    <textarea
                      placeholder="Add auditor notes or explain override reasoning..."
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 placeholder:text-slate-500 transition"
                      rows={2}
                      value={feedbackNote}
                      onChange={(e) => setFeedbackNote(e.target.value)}
                    />
                    <button
                      onClick={submitFeedback}
                      disabled={feedbackState === "submitting"}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 rounded-lg text-sm disabled:opacity-50 transition shadow-lg shadow-blue-500/20"
                    >
                      {feedbackState === "submitting" ? (
                        <span className="flex items-center justify-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                        </span>
                      ) : "Submit Review"}
                    </button>
                  </div>
                )}
              </div>

              {/* Transaction ID footer */}
              <p className="mt-4 text-xs text-slate-600 font-mono">
                txn_id: {displayData.id}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
