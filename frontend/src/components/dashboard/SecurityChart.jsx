import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const securityData = [
  { day: "Mon", threats: 12, vulnerabilities: 5, scans: 18 },
  { day: "Tue", threats: 19, vulnerabilities: 8, scans: 24 },
  { day: "Wed", threats: 10, vulnerabilities: 4, scans: 15 },
  { day: "Thu", threats: 25, vulnerabilities: 11, scans: 32 },
  { day: "Fri", threats: 16, vulnerabilities: 7, scans: 27 },
  { day: "Sat", threats: 30, vulnerabilities: 13, scans: 38 },
  { day: "Sun", threats: 18, vulnerabilities: 6, scans: 22 },
];

function SecurityChart() {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Security Activity
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Weekly security monitoring overview
          </p>
        </div>

        <span className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300">
          Last 7 Days
        </span>
      </div>

      {/* Chart */}
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={securityData}
            margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
          >
            <defs>
              <linearGradient id="threatGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
              </linearGradient>

              <linearGradient id="scanGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#263449"
              vertical={false}
            />

            <XAxis
              dataKey="day"
              stroke="#64748b"
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              stroke="#64748b"
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#0b1220",
                border: "1px solid #334155",
                borderRadius: "10px",
                color: "#fff",
              }}
              labelStyle={{ color: "#94a3b8" }}
            />

            <Legend
              wrapperStyle={{
                paddingTop: "20px",
                fontSize: "12px",
              }}
            />

            <Area
              type="monotone"
              dataKey="threats"
              name="Threats"
              stroke="#06b6d4"
              strokeWidth={2}
              fill="url(#threatGradient)"
            />

            <Area
              type="monotone"
              dataKey="vulnerabilities"
              name="Vulnerabilities"
              stroke="#f59e0b"
              strokeWidth={2}
              fill="transparent"
            />

            <Area
              type="monotone"
              dataKey="scans"
              name="Scans"
              stroke="#8b5cf6"
              strokeWidth={2}
              fill="url(#scanGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default SecurityChart;