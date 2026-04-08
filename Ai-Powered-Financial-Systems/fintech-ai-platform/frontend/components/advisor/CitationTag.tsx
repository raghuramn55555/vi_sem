import { Citation } from "@/lib/types";
import { FileText } from "lucide-react";

interface CitationTagProps {
  citation: Citation;
  index: number;
}

/**
 * CitationTag — a compact, hoverable reference chip rendered below
 * each AI message. Shows the source document name and page number.
 * On hover, reveals a snippet of the retrieved chunk so the user
 * can verify the AI's grounding without opening the full document.
 */
export function CitationTag({ citation, index }: CitationTagProps) {
  return (
    <div className="group relative inline-block">
      {/* The visible chip */}
      <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-medium cursor-default hover:bg-blue-500/20 transition-colors">
        <FileText className="w-3 h-3 flex-shrink-0" />
        <span className="max-w-[140px] truncate">{citation.source}</span>
        <span className="text-blue-500/70">p.{citation.page}</span>
        {/* Superscript index */}
        <sup className="text-[10px] text-blue-400/60">[{index}]</sup>
      </div>

      {/* Hover tooltip — shows the raw chunk snippet */}
      <div className="absolute bottom-full left-0 mb-2 w-72 p-3 rounded-lg bg-slate-800 border border-slate-600/60 shadow-xl text-xs text-slate-300 leading-relaxed z-50 hidden group-hover:block pointer-events-none">
        <p className="font-semibold text-blue-400 mb-1 truncate">
          {citation.source} — Page {citation.page}
        </p>
        <p className="text-slate-400 line-clamp-4">{citation.snippet}</p>
      </div>
    </div>
  );
}
