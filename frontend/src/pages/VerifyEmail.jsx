import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Shield,
  MailCheck,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";

import { verifyEmail } from "../features/auth/authService";

function VerifyEmail() {
  const { token } = useParams();

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    const verify = async () => {
      try {
        await verifyEmail(token);

        if (cancelled) return;

        setSuccess(true);
        setMessage("Your email address has been verified successfully.");
      } catch (error) {
        if (cancelled) return;

        setSuccess(false);
        setMessage(
          error?.response?.data?.message ||
            "Email verification failed. Your verification link may be invalid or expired.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    verify();

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div
      className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#080f1d] bg-cover bg-center bg-no-repeat px-4 py-2"
      style={{
        backgroundImage: "url('/images/cyber-shield.jpg')",
      }}
    >
      {/* Background Overlay */}
      <div className="absolute inset-0 bg-[#050b18]/55" />

      {/* Background Effects */}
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

        {/* Verification Card */}
        <div className="w-full rounded-2xl border border-slate-800 bg-[#111c2e]/95 p-6 text-center shadow-2xl backdrop-blur-xl">
          {loading ? (
            <>
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-cyan-400/20 bg-cyan-500/10">
                <Loader2 size={36} className="animate-spin text-cyan-400" />
              </div>

              <h2 className="text-2xl font-bold text-white">Verifying Email</h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Please wait while we verify your email address. Do not close
                this page.
              </p>
            </>
          ) : success ? (
            <>
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-500/10">
                <CheckCircle2 size={36} className="text-emerald-400" />
              </div>

              <h2 className="text-2xl font-bold text-white">Email Verified!</h2>

              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-emerald-400">
                <MailCheck size={18} />
                Verification Successful
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-400">{message}</p>

              <p className="mt-4 text-xs text-slate-500">
                Redirecting you to login in a few seconds...
              </p>

              <Link
                to="/"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                <ArrowLeft size={18} />
                Go to Login
              </Link>
            </>
          ) : (
            <>
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-red-400/20 bg-red-500/10">
                <XCircle size={36} className="text-red-400" />
              </div>

              <h2 className="text-2xl font-bold text-white">
                Verification Failed
              </h2>

              <p className="mt-3 text-sm leading-6 text-red-400">{message}</p>

              <Link
                to="/"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 py-3 font-semibold text-slate-200 transition hover:bg-slate-700"
              >
                <ArrowLeft size={18} />
                Back to Login
              </Link>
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

export default VerifyEmail;
