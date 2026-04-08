"use client";

import { useRef, useState } from "react";
import { uploadAdvisorDocument } from "@/lib/api";
import { Upload, CheckCircle, XCircle, Loader2, FileText } from "lucide-react";

/**
 * DocumentUploader — drag-and-drop / click-to-upload panel for
 * adding PDF or text financial reports to the RAG vector store.
 *
 * Once uploaded, the document is chunked + embedded in ChromaDB
 * and becomes available as a grounding source for the advisor.
 */
export function DocumentUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<
    "idle" | "uploading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  async function handleFile(file: File) {
    setStatus("uploading");
    setMessage("");
    try {
      const result = await uploadAdvisorDocument(file);
      setStatus("success");
      setMessage(`${result.chunks_stored} chunks indexed from "${file.name}"`);
    } catch (err: unknown) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Upload failed.");
    }
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div className="p-4 border-b border-slate-700/60">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
        Knowledge Base
      </p>

      {/* Drop zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`relative flex flex-col items-center justify-center gap-2 p-4 rounded-lg border-2 border-dashed cursor-pointer transition-colors ${
          isDragging
            ? "border-blue-500 bg-blue-500/10"
            : "border-slate-600/60 hover:border-slate-500 hover:bg-slate-700/30"
        }`}
      >
        {status === "uploading" ? (
          <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
        ) : (
          <Upload className="w-5 h-5 text-slate-500" />
        )}
        <p className="text-xs text-slate-400 text-center">
          {status === "uploading"
            ? "Indexing document..."
            : "Drop a PDF or .txt report here"}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt"
          className="hidden"
          onChange={onInputChange}
        />
      </div>

      {/* Status feedback */}
      {status === "success" && (
        <div className="mt-2 flex items-start gap-2 text-xs text-emerald-400">
          <CheckCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          <span>{message}</span>
        </div>
      )}
      {status === "error" && (
        <div className="mt-2 flex items-start gap-2 text-xs text-red-400">
          <XCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          <span>{message}</span>
        </div>
      )}

      {/* Hint */}
      <p className="mt-2 text-[11px] text-slate-600 flex items-center gap-1">
        <FileText className="w-3 h-3" />
        The AI will only answer from indexed documents.
      </p>
    </div>
  );
}
