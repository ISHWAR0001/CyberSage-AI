import {
  ShieldAlert,
  Bug,
  ScanSearch,
  CheckCircle,
  Clock,
  ArrowUpRight,
} from "lucide-react";

const activities = [
  {
    id: 1,
    title: "Critical vulnerability detected",
    description: "SQL Injection vulnerability found during web scan.",
    time: "10 minutes ago",
    type: "critical",
    status: "Critical",
  },
  {
    id: 2,
    title: "Security scan completed",
    description: "Network scan completed successfully.",
    time: "35 minutes ago",
    type: "success",
    status: "Completed",
  },
  {
    id: 3,
    title: "Suspicious activity detected",
    description: "Multiple failed login attempts detected.",
    time: "1 hour ago",
    type: "warning",
    status: "Warning",
  },
  {
    id: 4,
    title: "Vulnerability assessment completed",
    description: "Application security assessment generated.",
    time: "3 hours ago",
    type: "info",
    status: "Completed",
  },
];

const activityConfig = {
  critical: {
    icon: ShieldAlert,
    color: "text-red-400",
    background: "bg-red-500/10",
    badge: "bg-red-500/10 text-red-400",
  },
  success: {
    icon: CheckCircle,
    color: "text-emerald-400",
    background: "bg-emerald-500/10",
    badge: "bg-emerald-500/10 text-emerald-400",
  },
  warning: {
    icon: Bug,
    color: "text-amber-400",
    background: "bg-amber-500/10",
    badge: "bg-amber-500/10 text-amber-400",
  },
  info: {
    icon: ScanSearch,
    color: "text-cyan-400",
    background: "bg-cyan-500/10",
    badge: "bg-cyan-500/10 text-cyan-400",
  },
};

function RecentActivity() {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Recent Activity
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Latest security events
          </p>
        </div>

        <button className="flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300">
          View All
          <ArrowUpRight size={16} />
        </button>
      </div>

      {/* Activity List */}
      <div className="space-y-5">
        {activities.map((activity) => {
          const config = activityConfig[activity.type];
          const Icon = config.icon;

          return (
            <div
              key={activity.id}
              className="flex gap-4 border-b border-slate-800 pb-5 last:border-0 last:pb-0"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${config.background}`}
              >
                <Icon size={21} className={config.color} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-medium text-white">
                    {activity.title}
                  </h3>

                  <span
                    className={`rounded-md px-2 py-1 text-xs font-medium ${config.badge}`}
                  >
                    {activity.status}
                  </span>
                </div>

                <p className="mt-1 text-sm text-slate-400">
                  {activity.description}
                </p>

                <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                  <Clock size={13} />
                  {activity.time}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default RecentActivity;