import { useEffect, useState } from "react";
import api from "../../api/axios";
import {
  Newspaper,
  Search,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
  BrainCircuit,
  CalendarDays,
  AlertTriangle,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";

const categories = [
  { label: "All News", value: "all", icon: Newspaper },
  { label: "Cybersecurity", value: "Cybersecurity", icon: ShieldAlert },
  {
    label: "Artificial Intelligence",
    value: "Artificial Intelligence",
    icon: BrainCircuit,
  },
];

const severityStyles = {
  Critical: "bg-red-500/15 text-red-400 border-red-500/30",
  High: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  Medium: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  Low: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  Informational: "bg-gray-500/15 text-gray-400 border-gray-500/30",
};

const News = () => {
  const [articles, setArticles] = useState([]);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [analyzingId, setAnalyzingId] = useState(null);
  const [analysis, setAnalysis] = useState("");
  const [analysisModal, setAnalysisModal] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  const fetchNews = async () => {
    try {
      setLoading(true);
      setError("");

      const params = { page, limit: 12 };

      if (category !== "all") params.category = category;
      if (search.trim()) params.search = search.trim();

      const response = await api.get("/news", { params });

      setArticles(response.data.data || []);
      setPagination(response.data.pagination || {});
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load news. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeNews = async (articleId) => {
    try {
      setAnalyzingId(articleId);
      setAnalysis("");
      setAnalysisError("");
      setAnalysisModal(true);

      const response = await api.post("/news/analyze", {
        articleId,
      });

      setAnalysis(response.data.data.analysis);
    } catch (error) {
      setAnalysisError(
        error.response?.data?.message || "Unable to analyze this news article.",
      );
    } finally {
      setAnalyzingId(null);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [category, page]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setPage(1);
      fetchNews();
    }, 400);

    return () => clearTimeout(timeout);
  }, [search]);

  const formatDate = (date) => {
    if (!date) return "Recently published";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen space-y-6 p-4 text-white md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-cyan-400">
            <Newspaper size={20} />
            <span className="text-sm font-semibold uppercase tracking-wider">
              Intelligence Feed
            </span>
          </div>

          <h1 className="text-3xl font-bold">Cyber & AI News</h1>

          <p className="mt-2 text-sm text-gray-400">
            Stay updated with cybersecurity threats, AI innovations and
            technology developments.
          </p>
        </div>

        <button
          onClick={fetchNews}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-sm font-medium text-cyan-400 transition hover:bg-cyan-500/20 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh News
        </button>
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-3">
        {categories.map((item) => {
          const Icon = item.icon;
          const active = category === item.value;

          return (
            <button
              key={item.value}
              onClick={() => {
                setPage(1);
                setCategory(item.value);
              }}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm transition ${
                active
                  ? "border-cyan-500 bg-cyan-500/15 text-cyan-400"
                  : "border-white/10 bg-white/5 text-gray-400 hover:border-white/20 hover:text-white"
              }`}
            >
              <Icon size={16} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
        />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search cybersecurity threats, AI updates, news..."
          className="w-full rounded-xl border border-white/10 bg-[#111827] py-3 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-cyan-500/50"
        />
      </div>

      {/* News count */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Latest Updates</h2>

        <span className="text-sm text-gray-400">
          {pagination.total ?? articles.length} articles
        </span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-52 items-center justify-center gap-3 text-cyan-400">
          <Loader2 className="animate-spin" size={24} />
          <span>Fetching latest intelligence...</span>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-red-400">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle size={18} />
            News Loading Failed
          </div>
          <p className="mt-2 text-sm">{error}</p>
          <button onClick={fetchNews} className="mt-3 text-sm underline">
            Try again
          </button>
        </div>
      )}

      {/* Articles */}
      {!loading && !error && articles.length > 0 && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {articles.map((article) => (
            <article
              key={article._id}
              className="flex flex-col rounded-xl border border-white/10 bg-[#111827] p-5 transition hover:border-cyan-500/40"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <span className="rounded-md bg-cyan-500/10 px-3 py-1 text-xs text-cyan-400">
                  {article.category}
                </span>

                <span
                  className={`rounded-md border px-2.5 py-1 text-xs ${
                    severityStyles[article.severity] ||
                    severityStyles.Informational
                  }`}
                >
                  {article.severity || "Informational"}
                </span>
              </div>

              <h3 className="text-lg font-semibold leading-relaxed text-white">
                {article.title}
              </h3>

              <p className="mt-3 line-clamp-4 flex-1 text-sm leading-6 text-gray-400">
                {article.summary ||
                  article.description ||
                  "No description available."}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <div className="space-y-1 text-xs text-gray-500">
                  <div className="flex items-center gap-2">
                    <Newspaper size={13} />
                    {article.source}
                  </div>

                  <div className="flex items-center gap-2">
                    <CalendarDays size={13} />
                    {formatDate(article.publishedAt)}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleAnalyzeNews(article._id)}
                    disabled={analyzingId === article._id}
                    className="flex items-center gap-2 rounded-lg bg-purple-500/10 px-3 py-2 text-sm font-medium text-purple-400 transition hover:bg-purple-500/20 disabled:opacity-50"
                  >
                    <Sparkles size={15} />
                    {analyzingId === article._id
                      ? "Analyzing..."
                      : "AI Analyze"}
                  </button>

                  {article.link && (
                    <a
                      href={article.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-lg bg-cyan-500/10 px-3 py-2 text-sm font-medium text-cyan-400 transition hover:bg-cyan-500/20"
                    >
                      Read Article
                      <ExternalLink size={15} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && articles.length === 0 && (
        <div className="rounded-xl border border-white/10 bg-[#111827] py-16 text-center">
          <Newspaper size={40} className="mx-auto text-gray-500" />
          <h3 className="mt-4 text-lg font-semibold">No News Found</h3>
          <p className="mt-2 text-sm text-gray-400">
            Try another category or search keyword.
          </p>
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-4">
          <button
            disabled={page <= 1}
            onClick={() => setPage((prev) => prev - 1)}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-30"
          >
            Previous
          </button>

          <span className="text-sm text-gray-400">
            Page {page} of {pagination.totalPages}
          </span>

          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((prev) => prev + 1)}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-30"
          >
            Next
          </button>
        </div>
      )}

      {/* AI Analysis Modal */}
      {analysisModal && (
        <div
          className="fixed inset-0 z-[3000] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setAnalysisModal(false);
            }
          }}
        >
          <div className="max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-purple-500/20 bg-[#111827] shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-purple-500/15 p-2.5">
                  <Sparkles className="text-purple-400" size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-white">
                    AI News Intelligence
                  </h2>
                  <p className="text-xs text-gray-400">
                    Powered by CyberSage AI
                  </p>
                </div>
              </div>

              <button
                onClick={() => setAnalysisModal(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="max-h-[65vh] overflow-y-auto p-6">
              {analyzingId && (
                <div className="flex min-h-52 flex-col items-center justify-center gap-4">
                  <Loader2 size={38} className="animate-spin text-purple-400" />
                  <p className="font-medium text-white">
                    Analyzing News with AI...
                  </p>
                  <p className="text-center text-sm text-gray-400">
                    Evaluating news summary, cybersecurity impact and
                    recommended security actions.
                  </p>
                </div>
              )}

              {analysisError && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5">
                  <div className="flex items-center gap-2 font-semibold text-red-400">
                    <AlertTriangle size={19} />
                    Analysis Failed
                  </div>
                  <p className="mt-2 text-sm text-gray-300">{analysisError}</p>
                </div>
              )}

              {analysis && (
                <div className="rounded-xl border border-purple-500/20 bg-[#0b1220] p-5">
                  <div className="mb-4 flex items-center gap-2 text-purple-400">
                    <BrainCircuit size={20} />
                    <h3 className="font-semibold">Intelligence Report</h3>
                  </div>

                  <div className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-300">
                    {analysis}
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-4 text-xs text-gray-500">
                    AI-generated assessment based on available news metadata and
                    description. Verify important security findings using the
                    original source.
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end border-t border-white/10 p-4">
              <button
                onClick={() => setAnalysisModal(false)}
                className="rounded-lg border border-white/10 px-5 py-2 text-sm text-gray-300 transition hover:bg-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default News;
