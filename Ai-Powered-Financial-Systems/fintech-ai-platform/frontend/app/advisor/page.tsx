/**
 * RAG Fiduciary Advisor Page
 *
 * Hosts the ChatInterface component. The page itself is a server component;
 * all interactivity lives inside the "use client" ChatInterface.
 */

import { ChatInterface } from "@/components/advisor/ChatInterface";
import { Brain, BookOpen } from "lucide-react";

export default function AdvisorPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Page header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Brain className="w-6 h-6 text-blue-400" />
              <h1 className="text-2xl font-bold text-slate-100">
                Fiduciary AI Advisor
              </h1>
            </div>
            <p className="text-sm text-slate-400 max-w-xl">
              Ask questions about your uploaded financial reports. Every answer
              is grounded in your documents — no hallucinations, full citations.
            </p>
          </div>

          {/* RAG indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20">
            <BookOpen className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-xs font-semibold text-blue-400">
              RAG-Powered
            </span>
          </div>
        </div>

        <ChatInterface />
      </div>
    </main>
  );
}
