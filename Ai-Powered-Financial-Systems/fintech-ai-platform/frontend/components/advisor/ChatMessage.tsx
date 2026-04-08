import { ChatMessage as ChatMessageType } from "@/lib/types";
import { CitationTag } from "./CitationTag";
import { AlertTriangle, Bot, User } from "lucide-react";

interface ChatMessageProps {
  message: ChatMessageType;
}

/**
 * ChatMessage — renders a single message bubble in the advisor chat.
 *
 * User messages: right-aligned, slate background.
 * Assistant messages: left-aligned, with:
 *   - The AI reply text
 *   - A "human verification required" warning banner (if needs_human)
 *   - Citation chips for every source the AI referenced
 */
export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  const formattedTime = message.timestamp.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser
            ? "bg-blue-600"
            : "bg-slate-700 border border-slate-600"
        }`}
      >
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-blue-400" />
        )}
      </div>

      {/* Bubble + metadata */}
      <div
        className={`flex flex-col gap-2 max-w-[78%] ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        {/* Message bubble */}
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? "bg-blue-600 text-white rounded-tr-sm"
              : "bg-slate-800 border border-slate-700/60 text-slate-200 rounded-tl-sm"
          }`}
        >
          {message.content}
        </div>

        {/* Human verification warning — shown when RAG has no good answer */}
        {message.needs_human && (
          <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs max-w-full">
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            <span>
              This query requires a licensed human financial advisor. The AI
              could not find sufficient grounding in the uploaded documents.
            </span>
          </div>
        )}

        {/* Citation chips */}
        {message.citations && message.citations.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {message.citations.map((citation, i) => (
              <CitationTag key={i} citation={citation} index={i + 1} />
            ))}
          </div>
        )}

        {/* Timestamp */}
        <span className="text-[11px] text-slate-600">{formattedTime}</span>
      </div>
    </div>
  );
}
