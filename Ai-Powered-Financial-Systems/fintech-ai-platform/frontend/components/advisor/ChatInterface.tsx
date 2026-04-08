"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ChatMessage as ChatMessageType } from "@/lib/types";
import { sendAdvisorMessage } from "@/lib/api";
import { ChatMessage } from "./ChatMessage";
import { TypingIndicator } from "./TypingIndicator";
import { DocumentUploader } from "./DocumentUploader";
import { Send, Trash2, ShieldCheck } from "lucide-react";

// Starter prompts to guide new users
const SUGGESTED_PROMPTS = [
  "What are the key risks highlighted in the uploaded report?",
  "Summarize the revenue trends from the financial statements.",
  "What is the debt-to-equity ratio mentioned in the documents?",
  "Are there any red flags in the cash flow statements?",
];

/**
 * ChatInterface — the full RAG Fiduciary Advisor UI.
 *
 * Layout:
 *  ┌─────────────────────────────────────────────┐
 *  │  Left sidebar: document uploader + info     │
 *  │  Right panel: chat messages + input bar     │
 *  └─────────────────────────────────────────────┘
 *
 * State:
 *  - messages: full conversation history (shown in UI + sent to API)
 *  - isLoading: controls typing indicator visibility
 *  - error: surface API errors inline
 *
 * The conversation history is passed to the API on every turn so the
 * LLM has context for follow-up questions (multi-turn RAG).
 */
export function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      setError(null);
      setInput("");

      // Optimistically add the user message
      const userMsg: ChatMessageType = {
        id: crypto.randomUUID(),
        role: "user",
        content: trimmed,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      try {
        // Build history in the format the API expects (exclude the just-added msg)
        const history = messages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const response = await sendAdvisorMessage({
          message: trimmed,
          history,
        });

        const assistantMsg: ChatMessageType = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: response.reply,
          citations: response.citations,
          needs_human: response.needs_human,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : "Failed to reach the advisor."
        );
        // Remove the optimistic user message on failure
        setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
      } finally {
        setIsLoading(false);
        // Re-focus input after response
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    },
    [messages, isLoading]
  );

  // Submit on Enter (Shift+Enter = newline)
  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function clearChat() {
    setMessages([]);
    setError(null);
    inputRef.current?.focus();
  }

  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-[calc(100vh-120px)] min-h-[600px] rounded-xl border border-slate-700/60 overflow-hidden bg-slate-900/50">

      {/* ── Left Sidebar ── */}
      <aside className="w-64 flex-shrink-0 border-r border-slate-700/60 flex flex-col bg-slate-900/80">
        <DocumentUploader />

        {/* Advisor info */}
        <div className="p-4 flex-1">
          <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/8 border border-blue-500/20">
            <ShieldCheck className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-blue-400 mb-1">
                Fiduciary Constraints
              </p>
              <ul className="text-[11px] text-slate-400 space-y-1 leading-relaxed">
                <li>• Answers only from uploaded documents</li>
                <li>• Every claim includes a source citation</li>
                <li>• Uncertain answers escalate to human review</li>
                <li>• All PII is scrubbed before processing</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Clear chat button */}
        {messages.length > 0 && (
          <div className="p-4 border-t border-slate-700/60">
            <button
              onClick={clearChat}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-slate-700/60 hover:border-red-500/30 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear conversation
            </button>
          </div>
        )}
      </aside>

      {/* ── Chat Panel ── */}
      <div className="flex flex-col flex-1 min-w-0">

        {/* Message list */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {isEmpty ? (
            /* Empty state with suggested prompts */
            <div className="flex flex-col items-center justify-center h-full gap-6 text-center">
              <div>
                <p className="text-slate-300 font-semibold text-lg mb-1">
                  RAG Fiduciary Advisor
                </p>
                <p className="text-slate-500 text-sm max-w-sm">
                  Upload a financial report on the left, then ask questions.
                  Every answer is grounded in your documents with full citations.
                </p>
              </div>

              {/* Suggested prompts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    className="px-3 py-2.5 rounded-lg text-xs text-left text-slate-400 bg-slate-800/60 border border-slate-700/60 hover:border-blue-500/40 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              {isLoading && <TypingIndicator />}
            </>
          )}

          {/* Error banner */}
          {error && (
            <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Scroll anchor */}
          <div ref={bottomRef} />
        </div>

        {/* ── Input Bar ── */}
        <div className="border-t border-slate-700/60 px-4 py-4 bg-slate-900/60">
          <div className="flex items-end gap-3">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Ask about your financial documents..."
              rows={1}
              disabled={isLoading}
              className="flex-1 resize-none bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-colors disabled:opacity-50 max-h-32 overflow-y-auto"
              style={{ lineHeight: "1.5" }}
              aria-label="Message input"
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
              className="flex-shrink-0 w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white flex items-center justify-center transition-colors"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="mt-2 text-[11px] text-slate-600 text-center">
            Enter to send · Shift+Enter for new line · Answers grounded in uploaded documents only
          </p>
        </div>
      </div>
    </div>
  );
}
