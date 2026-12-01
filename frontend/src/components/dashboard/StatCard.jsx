import {
  ShieldAlert,
  Bug,
  Scan,
  Gauge,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

const iconMap = {
  threats: ShieldAlert,
  vulnerabilities: Bug,
  scans: Scan,
  score: Gauge,
};

function StatCard({
  title,
  value,
  change,
  description,
  type,
  positive = true,
}) {
  const Icon = iconMap[type] || Gauge;

  return (
    <div className="group rounded-2xl border border-slate-800 bg-[#111c2e] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500/40 hover:shadow-lg hover:shadow-cyan-500/5">
      {/* Card Header */}
      <div className="flex items-center justify-between">
        <div className="rounded-xl bg-cyan-500/10 p-3">
          <Icon className="h-6 w-6 text-cyan-400" />
        </div>

        {change && (
          <div
            className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium ${
              positive
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-red-500/10 text-red-400"
            }`}
          >
            {positive ? (
              <TrendingUp size={14} />
            ) : (
              <TrendingDown size={14} />
            )}
            {change}
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="mt-5">
        <p className="text-sm font-medium text-slate-400">{title}</p>

        <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
          {value}
        </h2>

        <p className="mt-2 text-xs text-slate-500">{description}</p>
      </div>
    </div>
  );
}

export default StatCard;