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

function SecurityChart({ data = [] }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Security Activity
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Actual scans and vulnerabilities recorded over the last 7 days
          </p>
        </div>

        <span className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300">
          Last 7 Days
        </span>
      </div>

      {data.length === 0 ? (
        <div className="flex h-80 items-center justify-center text-sm text-slate-500">
          No security activity recorded yet.
        </div>
      ) : (
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
            >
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
                allowDecimals={false}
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
                fill="transparent"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default SecurityChart;