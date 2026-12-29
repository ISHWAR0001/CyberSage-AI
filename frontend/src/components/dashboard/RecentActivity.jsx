import {
  ShieldAlert,
  ScanSearch,
  CheckCircle,
  Clock,
  Bug,
  ShieldCheck,
  LockKeyhole,
} from "lucide-react";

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

function getRelativeTime(date) {
  if (!date) return "Time unavailable";

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "Time unavailable";

  const diff = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minute(s) ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hour(s) ago`;

  const days = Math.floor(hours / 24);

  return `${days} day(s) ago`;
}

function getActivityConfig(activity) {
  if (activity.type === "security_event") {
    switch (activity.status) {
      case "login_success":
        return {
          ...activityConfig.success,
          icon: ShieldCheck,
          label: "Login Success",
        };

      case "login_failed":
        return {
          ...activityConfig.warning,
          label: "Login Failed",
        };

      case "account_locked":
        return {
          ...activityConfig.critical,
          icon: LockKeyhole,
          label: "Account Locked",
        };

      case "suspicious_login":
        return {
          ...activityConfig.critical,
          label: "Suspicious Login",
        };

      default:
        return {
          ...activityConfig.info,
          label: activity.severity || "Security Event",
        };
    }
  }

  if (activity.status === "completed") {
    return activity.findings > 0
      ? { ...activityConfig.warning, label: "Findings Detected" }
      : { ...activityConfig.success, label: "Clean Scan" };
  }

  return {
    ...activityConfig.critical,
    label: "Scan Failed",
  };
}

function RecentActivity({ activities = [] }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white">
          Recent Activity
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Latest security scans and account security events
        </p>
      </div>

      {activities.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500">
          No recent activity. Run your first security scan to get started.
        </div>
      ) : (
        <div className="space-y-5">
          {activities.map((activity) => {
            const config = getActivityConfig(activity);
            const Icon = config.icon;

            return (
              <div
                key={`${activity.type || "activity"}-${activity.id}`}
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
                      {config.label}
                    </span>
                  </div>

                  <p className="mt-1 break-all text-sm text-slate-400">
                    {activity.description}
                  </p>

                  {activity.deviceInfo && (
                    <p className="mt-1 text-xs text-slate-500">
                      Device: {activity.deviceInfo}
                    </p>
                  )}

                  <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                    <Clock size={13} />
                    {getRelativeTime(activity.scannedAt)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default RecentActivity;