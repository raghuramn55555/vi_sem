import { Bot } from "lucide-react";

/**
 * TypingIndicator — animated "AI is thinking" bubble.
 * Shown while awaiting the RAG pipeline response.
 */
export function TypingIndicator() {
  return (
    <div className="flex gap-3 items-end">
      {/* Avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center">
        <Bot className="w-4 h-4 text-blue-400" />
      </div>

      {/* Animated dots */}
      <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-slate-800 border border-slate-700/60">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
