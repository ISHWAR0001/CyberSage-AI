import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, Mail, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";

import { forgotPassword } from "../features/auth/authService";
import useAuthStore from "../features/auth/authStore";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const resetLinkSent = sessionStorage.getItem("resetLinkSent");

    if (resetLinkSent === "true") {
      sessionStorage.removeItem("resetLinkSent");
      navigate("/", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setErrorMessage("");

      await forgotPassword(email.trim());

      sessionStorage.setItem("resetLinkSent", "true");

      setSuccessMessage(
        "Password reset link has been sent to your email address.",
      );

      setEmail("");
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Failed to send reset link. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#080f1d] bg-cover bg-center bg-no-repeat px-4 py-2"
      style={{
        backgroundImage: "url('/images/cyber-shield.jpg')",
      }}
    >
      {/* Background overlay */}
      <div className="absolute inset-0 bg-[#050b18]/55" />

      {/* Background effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-blue-600/10 blur-[120px]" />

      {/* Main Content */}
      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-3">
        {/* Branding */}
        <div className="text-center">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-500/10">
            <Shield size={36} className="text-cyan-400" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">
            Cyber<span className="text-cyan-400">Sage</span>
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            AI-Powered Cybersecurity Platform
          </p>
        </div>

        {/* Forgot Password Card */}
        <div className="w-full rounded-2xl border border-slate-800 bg-[#111c2e]/95 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
          {successMessage ? (
            /* Success Screen */
            <div className="py-5 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-500/10">
                <CheckCircle2 size={36} className="text-emerald-400" />
              </div>

              <h2 className="text-2xl font-bold text-white">
                Reset Link Sent!
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                {successMessage}
              </p>

              <Link
                to="/"
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                <ArrowLeft size={18} />
                Back to Login
              </Link>
            </div>
          ) : (
            <>
              {/* Heading */}
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white">
                  Forgot Password?
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Don't worry! Enter your registered email address and we'll
                  send you a link to reset your password.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Email Address
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-700 bg-[#0b1220] px-3 transition focus-within:border-cyan-400">
                    <Mail size={18} className="shrink-0 text-slate-500" />

                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                      className="w-full bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500"
                    />
                  </div>
                </div>

                {/* Error Message */}
                {errorMessage && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-3 text-sm text-red-400">
                    {errorMessage}
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 font-semibold text-slate-950 shadow-lg shadow-cyan-500/10 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Sending Reset Link...
                    </>
                  ) : (
                    <>
                      <Mail size={18} />
                      Send Reset Link
                    </>
                  )}
                </button>
              </form>

              {/* Back to Login */}
              <div className="mt-6 border-t border-slate-800 pt-5 text-center">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-400 transition hover:text-cyan-300"
                >
                  <ArrowLeft size={16} />
                  Back to Login
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500">
          Protected by CyberSage Security Systems
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;
