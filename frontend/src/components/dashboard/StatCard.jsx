
import {
  ShieldAlert,
  Bug,
  Scan,
  Gauge,
} from "lucide-react";

const iconMap = {
  threats: ShieldAlert,
  vulnerabilities: Bug,
  scans: Scan,
  score: Gauge,
};

function StatCard({ title, value = 0, description, type }) {
  const Icon = iconMap[type] || Gauge;

  return (
    <div className="group rounded-2xl border border-slate-800 bg-[#111c2e] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500/40 hover:shadow-lg hover:shadow-cyan-500/5">
      <div className="flex items-center justify-between">
        <div className="rounded-xl bg-cyan-500/10 p-3">
          <Icon className="h-6 w-6 text-cyan-400" />
        </div>
      </div>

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