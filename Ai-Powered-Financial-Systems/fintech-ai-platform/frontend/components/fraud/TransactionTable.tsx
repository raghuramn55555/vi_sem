"use client";

import { useState, useEffect } from "react";
import { Transaction, AIDecision } from "@/lib/types";
import { XAIExplanationCard } from "./XAIExplanationCard";
import { Search, SlidersHorizontal } from "lucide-react";
import { io } from "socket.io-client";

interface TransactionTableProps {
  transactions: Transaction[];
}

const DECISION_FILTERS: { label: string; value: AIDecision | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Approved", value: "approved" },
  { label: "Blocked", value: "blocked" },
  { label: "Flagged", value: "flagged" },
  { label: "Review", value: "review" },
];

/**
 * TransactionTable — the top-level fraud dashboard list component.
 *
 * Features:
 *  - Search by merchant name
 *  - Filter by AI decision type
 *  - Renders a list of XAIExplanationCards (one per transaction)
 *  - Live Feed WebSockets connection
 */
export function TransactionTable({ transactions: initialTransactions }: TransactionTableProps) {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<AIDecision | "all">("all");
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [newTxIds, setNewTxIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Connect to WebSocket server running on Node.js
    const socket = io(process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000");

    socket.on("connect", () => console.log("Auditor Dashboard connected to Live Feed"));

    socket.on("new_transaction_risk", (newTx: Transaction) => {
      setTransactions((prev) => {
        // Prevent duplicate appending if same ID comes through
        if (prev.find(t => t.id === newTx.id)) return prev;
        return [newTx, ...prev];
      });

      setNewTxIds((prev) => {
        const next = new Set(prev);
        next.add(newTx.id);
        return next;
      });

      // Remove the "pulse" highlight after 3 seconds
      setTimeout(() => {
        setNewTxIds((prev) => {
          const next = new Set(prev);
          next.delete(newTx.id);
          return next;
        });
      }, 3000);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Apply search + filter
  const filtered = transactions.filter((txn) => {
    const matchesSearch = txn.merchant
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesFilter =
      activeFilter === "all" || txn.decision === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-4">
      {/* ── Controls Bar ── */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search merchant..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-800 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-colors"
            aria-label="Search transactions by merchant"
          />
        </div>

        {/* Decision filter pills */}
        <div className="flex items-center gap-2 flex-wrap">
          <SlidersHorizontal className="w-4 h-4 text-slate-500 flex-shrink-0" />
          {DECISION_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setActiveFilter(f.value)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${activeFilter === f.value
                  ? "bg-blue-600 text-white"
                  : "bg-slate-700/60 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
                }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Transaction Cards ── */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-500 text-sm">
          No transactions match your filters.
        </div>
      ) : (
        <div className="space-y-3 relative">
          {filtered.map((txn) => {
            const isNew = newTxIds.has(txn.id);
            return (
              <div
                key={txn.id}
                className={`transition-all duration-1000 ${isNew ? "shadow-[0_0_20px_rgba(59,130,246,0.3)] ring-1 ring-blue-500 -translate-y-1" : ""
                  } rounded-xl`}
              >
                <XAIExplanationCard transaction={txn} />
              </div>
            );
          })}
        </div>
      )}

      {/* Result count */}
      <p className="text-xs text-slate-600 text-right">
        Showing {filtered.length} of {transactions.length} transactions
      </p>
    </div>
  );
}
