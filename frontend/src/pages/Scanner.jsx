import { useState } from "react";
import {
  ScanSearch,
  ShieldCheck,
  AlertTriangle,
  LoaderCircle,
  Globe,
  RefreshCw,
} from "lucide-react";
import api from "../api/axios";

function Scanner() {
  const [targetUrl, setTargetUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleScan = async (e) => {
    e.preventDefault();

    if (!targetUrl.trim()) {
      setError("Please enter a website URL.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await api.post("/scanner/scan", {
        targetUrl: targetUrl.trim(),
      });

      setResult(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to complete the security scan. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const summary = result?.summary;

  const severityColors = {
    Critical: "text-red-400 bg-red-500/10 border-red-500/20",
    High: "text-orange-400 bg-orange-500/10 border-orange-500/20",
    Medium: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
    Low: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    Info: "text-slate-400 bg-slate-500/10 border-slate-500/20",
  };

  return (
    <div className="space-y-6 text-slate-200">
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-500/10 p-3">
            <ScanSearch className="text-cyan-400" size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">
              Vulnerability Scanner
            </h1>
            <p className="text-sm text-slate-400">
              Analyze website security configurations.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#111a2b] p-6">
        <h2 className="mb-2 text-lg font-semibold text-white">
          Start Security Scan
        </h2>

        <p className="mb-5 text-sm text-slate-400">
          Enter a public website URL that you own or have permission to assess.
        </p>

        <form onSubmit={handleScan} className="space-y-4">
          <label className="block text-sm font-medium text-slate-300">
            Target Website
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-700 bg-[#0b1220] px-4">
              <Globe size={19} className="shrink-0 text-slate-500" />
              <input
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <ScanSearch size={18} />
                  Start Scan
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}
      </div>

      {loading && (
        <div className="rounded-2xl border border-slate-800 bg-[#111a2b] p-10 text-center">
          <LoaderCircle
            className="mx-auto mb-4 animate-spin text-cyan-400"
            size={36}
          />
          <p className="font-semibold text-white">
            Analyzing website security...
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Checking HTTPS, security headers and cookie configurations.
          </p>
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-[#111a2b] p-5">
              <p className="text-sm text-slate-400">Risk Score</p>
              <p className="mt-2 text-4xl font-bold text-white">
                {result.scan.riskScore}
                <span className="text-lg text-slate-500">/100</span>
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Based on detected configuration findings
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#111a2b] p-5">
              <p className="text-sm text-slate-400">Total Findings</p>
              <p className="mt-2 text-4xl font-bold text-white">
                {summary.total}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                HTTP Status: {result.statusCode}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {Object.entries(summary)
              .filter(([key]) => key !== "total")
              .map(([severity, count]) => (
                <div
                  key={severity}
                  className="rounded-xl border border-slate-800 bg-[#111a2b] p-4"
                >
                  <p className="text-xs capitalize text-slate-400">
                    {severity}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-white">
                    {count}
                  </p>
                </div>
              ))}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#111a2b] p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Security Findings
              </h2>
              <ShieldCheck className="text-cyan-400" size={22} />
            </div>

            {result.scan.findings.length === 0 ? (
              <div className="py-8 text-center">
                <ShieldCheck
                  className="mx-auto mb-3 text-emerald-400"
                  size={36}
                />
                <p className="font-semibold text-white">
                  No configured checks failed
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  This does not guarantee that the website is free of vulnerabilities.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {result.scan.findings.map((finding, index) => (
                  <div
                    key={`${finding.title}-${index}`}
                    className="rounded-xl border border-slate-800 bg-[#0b1220] p-4"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold text-white">
                        {finding.title}
                      </h3>
                      <span
                        className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                          severityColors[finding.severity]
                        }`}
                      >
                        {finding.severity}
                      </span>
                    </div>

                    <p className="text-sm leading-6 text-slate-400">
                      {finding.description}
                    </p>

                    <div className="mt-3 rounded-lg bg-cyan-500/5 p-3">
                      <p className="mb-1 text-xs font-semibold text-cyan-400">
                        Recommendation
                      </p>
                      <p className="text-sm text-slate-300">
                        {finding.recommendation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="text-xs text-slate-500">
            Scan type: Passive | Target: {result.scan.targetUrl}
          </p>
        </div>
      )}
    </div>
  );
}

export default Scanner;