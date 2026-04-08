/**
 * XAI Fraud & Transaction Dashboard
 *
 * Loads initial transactions from the Node.js API (which proxies FastAPI).
 * Falls back to mockData if the backend is unreachable.
 * Real-time updates arrive via Socket.io (handled in TransactionTable).
 */

import { DashboardStats } from "@/components/fraud/DashboardStats";
import { TransactionTable } from "@/components/fraud/TransactionTable";
import { mockTransactions } from "@/lib/mockData";
import { Transaction } from "@/lib/types";
import { Brain, Activity } from "lucide-react";

async function getTransactions(): Promise<Transaction[]> {
  try {
    // Server-side fetch — runs at request time (no caching so data is fresh)
    const res = await fetch("http://localhost:4000/api/fraud/transactions", {
      headers: {
        // Use a server-side token for the initial SSR load
        // In production, derive this from the user's session
        Authorization: `Bearer ${await getServerToken()}`,
      },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    return res.json();
  } catch {
    // Backend not running — fall back to mock data so UI still renders
    return mockTransactions;
  }
}

async function getServerToken(): Promise<string> {
  try {
    const res = await fetch("http://localhost:4000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "dashboard_ssr" }),
      cache: "no-store",
    });
    const { token } = await res.json();
    return token ?? "";
  } catch {
    return "";
  }
}

export default async function DashboardPage() {
  const transactions = await getTransactions();

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* ── Page Header ── */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Brain className="w-6 h-6 text-blue-400" />
              <h1 className="text-2xl font-bold text-slate-100">
                AI Fraud Dashboard
              </h1>
            </div>
            <p className="text-sm text-slate-400 max-w-xl">
              Every AI decision is fully explainable. Click{" "}
              <span className="text-blue-400 font-medium">Explain</span> on any
              transaction to see the exact variables that drove the outcome.
            </p>
          </div>

          {/* Live indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-400">
              Live Monitoring
            </span>
          </div>
        </div>

        {/* ── KPI Stats ── */}
        <DashboardStats transactions={transactions} />

        {/* ── Transaction List with XAI ── */}
        <div>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
            Recent Transactions
          </h2>
          <TransactionTable transactions={transactions} />
        </div>
      </div>
    </main>
  );
}
