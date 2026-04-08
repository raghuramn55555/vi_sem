import { AIDecision } from "@/lib/types";

// Maps each AI decision to a Tailwind color scheme
const decisionConfig: Record<
  AIDecision,
  { label: string; classes: string }
> = {
  approved: {
    label: "Approved",
    classes: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
  },
  blocked: {
    label: "Blocked",
    classes: "bg-red-500/15 text-red-400 border border-red-500/30",
  },
  flagged: {
    label: "Flagged",
    classes: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  },
  review: {
    label: "Under Review",
    classes: "bg-blue-500/15 text-blue-400 border border-blue-500/30",
  },
};

interface DecisionBadgeProps {
  decision: AIDecision;
}

export function DecisionBadge({ decision }: DecisionBadgeProps) {
  const config = decisionConfig[decision];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${config.classes}`}
    >
      {config.label}
    </span>
  );
}
