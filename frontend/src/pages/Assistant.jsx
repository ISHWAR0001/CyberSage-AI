import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Send,
  Sparkles,
  ShieldCheck,
  User,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";
import api from "../api/axios";

const suggestedPrompts = [
  "Explain SQL injection in simple terms",
  "How can I secure my website?",
  "Explain the difference between IDS and IPS",
  "What is a zero-day vulnerability?",
];

function Assistant() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSubmit = async (e) => {
    e?.preventDefault();

    const question = message.trim();

    if (!question || loading) return;

    if (question.length > 5000) {
      setError("Your message cannot exceed 5000 characters.");
      return;
    }

    setMessage("");
    setError("");
    setLoading(true);

    setMessages((previous) => [
      ...previous,
      {
        id: Date.now(),
        role: "user",
        content: question,
      },
    ]);

    try {
      const response = await api.post("/assistant/ask", {
        message: question,
      });

      const answer = response.data?.data?.answer;

      if (!answer) {
        throw new Error("AI returned an empty response.");
      }

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: answer,
        },
      ]);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        (err.response
          ? "Unable to generate an AI response."
          : "Unable to connect to the server. Please check your backend.");

      setError(errorMessage);
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handlePromptClick = (prompt) => {
    setMessage(prompt);
    setError("");
    textareaRef.current?.focus();
  };

  const handleNewChat = () => {
    if (loading) return;

    setMessages([]);
    setMessage("");
    setError("");
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-500/10 p-3">
            <Bot className="h-7 w-7 text-cyan-400" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              AI Cybersecurity Assistant
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Your AI-powered cybersecurity learning and security guide.
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleNewChat}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-cyan-500/40 hover:text-cyan-400 disabled:opacity-40"
          >
            <RotateCcw size={15} />
            New Chat
          </button>
        )}
      </section>

      {/* Welcome Section */}
      {messages.length === 0 && (
        <section className="rounded-2xl border border-slate-800 bg-[#111c2e] p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-cyan-500/10 p-3">
              <Sparkles className="h-6 w-6 text-cyan-400" />
            </div>

            <div>
              <h2 className="font-semibold text-white">
                How can I help you today?
              </h2>
              <p className="text-sm text-slate-400">
                Ask about cybersecurity concepts, threats, or security best
                practices.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {suggestedPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handlePromptClick(prompt)}
                className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 text-left text-sm text-slate-300 transition hover:border-cyan-500/40 hover:bg-cyan-500/5 hover:text-white"
              >
                {prompt}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Chat Messages */}
      {messages.length > 0 && (
        <section className="min-h-[350px] space-y-5 rounded-2xl border border-slate-800 bg-[#111c2e] p-4 sm:p-6">
          {messages.map((item) => (
            <div
              key={item.id}
              className={`flex gap-3 ${
                item.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  item.role === "assistant"
                    ? "bg-cyan-500/10 text-cyan-400"
                    : "bg-violet-500/10 text-violet-400"
                }`}
              >
                {item.role === "assistant" ? (
                  <Bot size={19} />
                ) : (
                  <User size={19} />
                )}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  item.role === "assistant"
                    ? "border border-slate-700 bg-slate-900/70 text-slate-200"
                    : "bg-cyan-500/10 text-white"
                }`}
              >
                <p className="mb-2 text-xs font-semibold text-cyan-400">
                  {item.role === "assistant" ? "CyberSage AI" : "You"}
                </p>

                <div className="whitespace-pre-wrap break-words text-sm leading-7">
                  {item.content}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                <Bot size={19} />
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-slate-400">
                <LoaderCircle
                  size={16}
                  className="animate-spin text-cyan-400"
                />
                CyberSage AI is thinking...
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </section>
      )}

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
        >
          {error}
        </div>
      )}

      {/* Chat Input */}
      <section className="rounded-2xl border border-slate-800 bg-[#111c2e] p-4 sm:p-5">
        <form onSubmit={handleSubmit}>
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Ask your cybersecurity question..."
            rows={3}
            maxLength={5000}
            disabled={loading}
            className="w-full resize-none rounded-xl border border-slate-700 bg-[#0b1220] p-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-500/50 disabled:opacity-60"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck size={16} className="text-emerald-400" />
              Cybersecurity-focused assistance
            </div>

            <button
              type="submit"
              disabled={!message.trim() || loading}
              className="flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? "Sending..." : "Send"}
              {loading ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
            </button>
          </div>

          <p className="mt-2 text-right text-xs text-slate-600">
            {message.length}/5000 characters
          </p>
        </form>
      </section>
    </div>
  );
}

export default Assistant;
