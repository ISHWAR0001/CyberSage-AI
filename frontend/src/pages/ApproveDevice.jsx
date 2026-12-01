import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Shield,
  ShieldCheck,
  ShieldX,
  Smartphone,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  respondToLoginApproval,
  getLoginApprovalStatus,
} from "../features/auth/authService";

function ApproveDevice() {
  const { token } = useParams();

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [rememberDevice, setRememberDevice] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [processed, setProcessed] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkApprovalStatus = async () => {
      const storageKey = `approvalProcessed-${token}`;

      // Check whether this link was already processed in this tab.
      const savedResult = sessionStorage.getItem(storageKey);

      if (savedResult === "true") {
        if (isMounted) {
          setProcessed(true);
          setCheckingStatus(false);
        }
        return;
      }

      try {
        const response = await getLoginApprovalStatus(token);

        if (!isMounted) return;

        if (response.status === "approved" || response.status === "rejected") {
          setProcessed(true);
          setStatus("This approval request has already been processed.");
          sessionStorage.setItem(storageKey, "true");
        } else if (response.status === "pending") {
          setProcessed(false);
        } else {
          setError("This approval link is invalid or expired.");
        }
      } catch (err) {
        if (!isMounted) return;

        setError(
            "This approval link is invalid, expired, or already used.",
        );
      } finally {
        if (isMounted) {
          setCheckingStatus(false);
        }
      }
    };

    checkApprovalStatus();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleApproval = async (action) => {
    try {
      setLoading(true);
      setError("");

      await respondToLoginApproval(
        token,
        action,
        action === "approve" ? rememberDevice : false,
      );

      sessionStorage.setItem(`approvalProcessed-${token}`, "true");

      setProcessed(true);
      setStatus("This approval request has already been processed.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "This approval request is invalid, expired, or already used.",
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

        {/* Approval Card */}
        <div className="w-full rounded-2xl border border-slate-800 bg-[#111c2e]/95 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
          {/* Success State */}
          {/* Loading State */}
          {checkingStatus ? (
            <div className="py-8 text-center">
              <Loader2
                size={40}
                className="mx-auto mb-4 animate-spin text-cyan-400"
              />

              <h2 className="text-xl font-bold text-white">
                Verifying Approval Link
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Please wait while we verify your request.
              </p>
            </div>
          ) : processed ? (
            <div className="py-5 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-500/10">
                <CheckCircle2 size={36} className="text-emerald-400" />
              </div>

              <h2 className="text-2xl font-bold text-white">
                Request Already Processed
              </h2>

              <p className="mt-3 text-sm leading-6 text-emerald-400">
                This approval request has already been processed. No further
                action is required.
              </p>
            </div>
          ) : status ? (
            <div className="py-5 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-500/10">
                <CheckCircle2 size={36} className="text-emerald-400" />
              </div>

              <h2 className="text-2xl font-bold text-white">
                Request Processed
              </h2>

              <p className="mt-3 text-sm leading-6 text-emerald-400">
                {status}
              </p>
            </div>
          ) : error ? (
            /* Error State */
            <div className="py-5 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-red-400/20 bg-red-500/10">
                <AlertCircle size={36} className="text-red-400" />
              </div>

              <h2 className="text-2xl font-bold text-white">Request Failed</h2>

              <p className="mt-3 text-sm leading-6 text-red-400">{error}</p>
            </div>
          ) : (
            <>
              {/* Heading */}
              <div className="mb-6 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-500/10">
                  <Smartphone size={28} className="text-cyan-400" />
                </div>

                <h2 className="text-2xl font-bold text-white">
                  New Device Login
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Someone is trying to access your CyberSage AI account from a
                  new device.
                </p>
              </div>

              {/* Security Notice */}
              <div className="mb-5 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={21}
                    className="mt-0.5 shrink-0 text-cyan-400"
                  />

                  <div>
                    <p className="text-sm font-semibold text-white">
                      Security Verification
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      Only approve this request if you recognize the login
                      attempt. Reject it if you did not initiate this login.
                    </p>
                  </div>
                </div>
              </div>

              <p className="mb-4 text-center text-sm text-slate-300">
                Do you recognize and approve this login request?
              </p>

              {/* Trust Device Checkbox */}
              <label className="mb-6 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-700 bg-[#0b1220] p-4 transition hover:border-cyan-500/40">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  disabled={loading}
                  className="mt-1 h-4 w-4 shrink-0 accent-cyan-500"
                />

                <span>
                  <span className="block text-sm font-medium text-white">
                    Trust this device for future logins
                  </span>

                  <span className="mt-1 block text-xs leading-5 text-slate-400">
                    If unchecked, you will need to approve this device through
                    email again on your next login.
                  </span>
                </span>
              </label>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => handleApproval("approve")}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={19} />
                      Approve Login
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleApproval("reject")}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-3 font-semibold text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ShieldX size={19} />
                  Reject Login
                </button>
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

export default ApproveDevice;
