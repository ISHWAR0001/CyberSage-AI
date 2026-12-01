import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Shield,
  ShieldCheck,
  LoaderCircle,
  CheckCircle,
  XCircle,
  ArrowLeft,
  MailCheck,
} from "lucide-react";

import { verifyEmailChange } from "../features/auth/authService";
import useAuthStore from "../features/auth/authStore";

function VerifyEmailChange() {
  const { token } = useParams();

  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Verifying your new email address...");

  const verificationStarted = useRef(false);

  useEffect(() => {
    let active = true;

    if (verificationStarted.current) return;
    verificationStarted.current = true;

    const verify = async () => {
      try {
        const response = await verifyEmailChange(token);

        if (!active) return;

        setStatus("success");

        useAuthStore.setState((state) => ({
          user: state.user
            ? { ...state.user, email: response.email }
            : state.user,
        }));

        setMessage(
          response.message ||
            "Your email address has been updated successfully.",
        );
      } catch (error) {
        if (!active) return;

        setStatus("error");

        setMessage(
          error.response?.data?.message ||
            "Unable to verify your email address. The link may be invalid or expired.",
        );
      }
    };

    if (token) {
      verify();
    } else {
      setStatus("error");
      setMessage("Verification token is missing.");
    }

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#080f1d] bg-cover bg-center bg-no-repeat px-4 py-2">
      {/* Background Image */}
      <div
        className="pointer-events-none fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/images/cyber-shield.jpg')",
        }}
      />

      {/* Background Overlay */}
      <div className="pointer-events-none fixed inset-0 bg-[#050b18]/55" />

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
          <div className="mb-5 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-500/10">
              <MailCheck size={32} className="text-cyan-400" />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-white">Email Verification</h2>

          {/* Status Icon */}
          <div className="my-7 flex justify-center">
            {status === "loading" && (
              <LoaderCircle size={44} className="animate-spin text-cyan-400" />
            )}

            {status === "success" && (
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-500/10">
                <CheckCircle size={38} className="text-emerald-400" />
              </div>
            )}

            {status === "error" && (
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-red-400/20 bg-red-500/10">
                <XCircle size={38} className="text-red-400" />
              </div>
            )}
          </div>

          {/* Status Heading */}
          <h3 className="text-xl font-semibold text-white">
            {status === "loading"
              ? "Please Wait"
              : status === "success"
                ? "Email Updated Successfully!"
                : "Verification Failed"}
          </h3>

          {/* Status Message */}
          <p
            className={`mt-3 text-sm leading-6 ${
              status === "success"
                ? "text-emerald-400"
                : status === "error"
                  ? "text-red-400"
                  : "text-slate-400"
            }`}
          >
            {message}
          </p>

          {/* Action Button */}
          {status !== "loading" && (
            <Link
              to={status === "success" ? "/" : "/profile"}
              className={`mt-7 flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold transition ${
                status === "success"
                  ? "bg-cyan-500 text-slate-950 hover:bg-cyan-400"
                  : "border border-slate-700 bg-slate-800/60 text-slate-200 hover:bg-slate-700"
              }`}
            >
              <ArrowLeft size={18} />
              {status === "success" ? "Go to Login" : "Back to Profile"}
            </Link>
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

export default VerifyEmailChange;
