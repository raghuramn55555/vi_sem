import { Transaction } from "@/lib/types";
import { ShieldCheck, ShieldX, AlertTriangle, Clock } from "lucide-react";

interface DashboardStatsProps {
  transactions: Transaction[];
}

/**
 * DashboardStats — summary KPI cards at the top of the fraud dashboard.
 * Counts are derived client-side from the transaction list.
 */
export function DashboardStats({ transactions }: DashboardStatsProps) {
  const counts = {
    approved: transactions.filter((t) => t.decision === "approved").length,
    blocked: transactions.filter((t) => t.decision === "blocked").length,
    flagged: transactions.filter((t) => t.decision === "flagged").length,
    review: transactions.filter((t) => t.decision === "review").length,
  };

  const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);

  const stats = [
    {
      label: "Approved",
      value: counts.approved,
      icon: ShieldCheck,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/20",
    },
    {
      label: "Blocked",
      value: counts.blocked,
      icon: ShieldX,
      color: "text-red-400",
      bg: "bg-red-500/10 border-red-500/20",
    },
    {
      label: "Flagged",
      value: counts.flagged,
      icon: AlertTriangle,
      color: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
    },
    {
      label: "Under Review",
      value: counts.review,
      icon: Clock,
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className={`rounded-xl border p-4 ${stat.bg} backdrop-blur-sm`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {stat.label}
              </span>
              <Icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        );
      })}
    </div>
  );
}
