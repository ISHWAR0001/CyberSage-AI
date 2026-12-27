import { useState } from "react";
import axios from "../../api/axios";
import {
  Search,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Globe,
  Loader2,
} from "lucide-react";

function ThreatIntelligence() {
  const [type, setType] = useState("ip");
  const [value, setValue] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyzeIndicator = async (e) => {
    e.preventDefault();

    if (!value.trim()) {
      setError("Please enter an indicator.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const response = await axios.post(
        "/threat-intelligence/analyze",
        { type, value: value.trim() }
      );

      setResult(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to analyze this indicator."
      );
    } finally {
      setLoading(false);
    }
  };

  const stats = result?.analysisStats || {};
  const totalDetections =
    (stats.malicious || 0) + (stats.suspicious || 0);

  const riskLevel =
    stats.malicious > 0
      ? "Malicious"
      : stats.suspicious > 0
      ? "Suspicious"
      : "No Malicious Detections";

  return (
    <div className="space-y-6 text-white">
      <div>
        <h1 className="text-2xl font-bold">Threat Intelligence</h1>
        <p className="mt-1 text-sm text-gray-400">
          Investigate IP addresses, domains, URLs and file hashes.
        </p>
      </div>

      <form
        onSubmit={analyzeIndicator}
        className="rounded-xl border border-gray-800 bg-gray-900 p-6"
      >
        <h2 className="mb-4 text-lg font-semibold">
          Indicator Analysis
        </h2>

        <label className="mb-2 block text-sm text-gray-400">
          Indicator Type
        </label>

        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setResult(null);
          }}
          className="mb-4 w-full rounded-lg border border-gray-700 bg-gray-800 p-3 text-white outline-none"
        >
          <option value="ip">IP Address</option>
          <option value="domain">Domain</option>
          <option value="url">URL</option>
          <option value="hash">File Hash</option>
        </select>

        <label className="mb-2 block text-sm text-gray-400">
          Enter Indicator
        </label>

        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={
            type === "ip"
              ? "Example: 8.8.8.8"
              : type === "domain"
              ? "Example: example.com"
              : type === "url"
              ? "Example: https://example.com"
              : "Enter MD5, SHA1 or SHA256 hash"
          }
          className="w-full rounded-lg border border-gray-700 bg-gray-800 p-3 text-white outline-none focus:border-blue-500"
        />

        <p className="mt-2 text-xs text-yellow-400">
          Only submit public indicators. Do not submit confidential URLs
          or private information.
        </p>

        <button
          type="submit"
          disabled={loading}
          className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Search size={18} />
          )}
          {loading ? "Analyzing..." : "Analyze Indicator"}
        </button>

        {error && (
          <p className="mt-4 text-sm text-red-400">{error}</p>
        )}
      </form>

      {result && (
        <div className="space-y-5">
          <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-gray-400">Analysis Result</p>
                <h2 className="mt-1 break-all text-lg font-semibold">
                  {result.indicator}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {totalDetections > 0 ? (
                  <ShieldAlert className="text-red-400" />
                ) : (
                  <ShieldCheck className="text-green-400" />
                )}
                <span
                  className={
                    totalDetections > 0
                      ? "text-red-400"
                      : "text-green-400"
                  }
                >
                  {riskLevel}
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Malicious", stats.malicious, "text-red-400"],
                ["Suspicious", stats.suspicious, "text-yellow-400"],
                ["Harmless", stats.harmless, "text-green-400"],
                ["Undetected", stats.undetected, "text-gray-300"],
              ].map(([label, count, color]) => (
                <div
                  key={label}
                  className="rounded-lg border border-gray-800 bg-gray-800/60 p-4"
                >
                  <p className="text-sm text-gray-400">{label}</p>
                  <p className={`mt-2 text-2xl font-bold ${color}`}>
                    {count ?? 0}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
            <h3 className="mb-4 font-semibold">Indicator Details</h3>

            <div className="space-y-3 text-sm">
              <p>
                <span className="text-gray-400">Type: </span>
                {result.type}
              </p>
              <p>
                <span className="text-gray-400">Reputation: </span>
                {result.reputation}
              </p>
              <p>
                <span className="text-gray-400">Country: </span>
                {result.country || "Not available"}
              </p>
              <p>
                <span className="text-gray-400">AS Owner: </span>
                {result.asOwner || "Not available"}
              </p>
              <p>
                <span className="text-gray-400">Last Analysis: </span>
                {result.lastAnalysisDate
                  ? new Date(result.lastAnalysisDate * 1000).toLocaleString()
                  : "Not available"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ThreatIntelligence;