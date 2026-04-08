import { XAIFactor } from "@/lib/types";

// Color mapping for risk tiers
const riskColors: Record<XAIFactor["risk"], string> = {
  low: "bg-emerald-500",
  medium: "bg-amber-500",
  high: "bg-red-500",
};

const riskTextColors: Record<XAIFactor["risk"], string> = {
  low: "text-emerald-400",
  medium: "text-amber-400",
  high: "text-red-400",
};

interface XAIFactorBarProps {
  factor: XAIFactor;
  /** Animate the bar fill on mount */
  animate?: boolean;
}

/**
 * XAIFactorBar — renders a single labeled progress bar showing
 * how much a given variable contributed to the AI's decision.
 * This is the core "explainability" primitive.
 */
export function XAIFactorBar({ factor, animate = true }: XAIFactorBarProps) {
  return (
    <div className="space-y-1">
      {/* Label row */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-300 font-medium">{factor.label}</span>
        <span className={`font-bold ${riskTextColors[factor.risk]}`}>
          {factor.weight}%
        </span>
      </div>

      {/* Progress bar track */}
      <div className="h-2 w-full rounded-full bg-slate-700/60 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${riskColors[factor.risk]}`}
          style={{ width: animate ? `${factor.weight}%` : "0%" }}
          role="progressbar"
          aria-valuenow={factor.weight}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${factor.label}: ${factor.weight}%`}
        />
      </div>
    </div>
  );
}
