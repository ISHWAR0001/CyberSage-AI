import { useState } from "react";
import { ShieldCheck, ShieldAlert, Smartphone, Copy } from "lucide-react";

import {
  setupTwoFactor,
  verifyTwoFactorSetup,
  disableTwoFactor,
} from "../features/auth/authService";

function SecuritySettings() {
  const [enabled, setEnabled] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [manualKey, setManualKey] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSetup = async () => {
    try {
      setLoading(true);
      setMessage("");
      setError("");

      const response = await setupTwoFactor();

      setQrCode(response.qrCode);
      setManualKey(response.manualEntryKey);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to start 2FA setup."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await verifyTwoFactorSetup(otp);

      setEnabled(true);
      setQrCode("");
      setManualKey("");
      setOtp("");

      setMessage(response.message || "2FA enabled successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "OTP verification failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await disableTwoFactor(password, otp);

      setEnabled(false);
      setPassword("");
      setOtp("");

      setMessage(response.message || "2FA disabled successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to disable 2FA."
      );
    } finally {
      setLoading(false);
    }
  };

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(manualKey);
      setMessage("Authenticator key copied.");
    } catch {
      setError("Unable to copy key. Please copy it manually.");
    }
  };

  return (
    <div className="min-h-screen bg-[#080d18] p-5 text-slate-200 md:p-8">
      <div className="mx-auto max-w-4xl">

        <div className="mb-8">
          <p className="mb-2 text-sm text-cyan-400">
            ACCOUNT MANAGEMENT
          </p>
          <h1 className="text-3xl font-bold text-white">
            Privacy & Security
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Protect your CyberSage AI account with additional security.
          </p>
        </div>

        <section className="rounded-2xl border border-slate-800 bg-[#111a2b] p-6">

          <div className="mb-6 flex items-center gap-3">
            <ShieldCheck className="text-cyan-400" size={26} />
            <div>
              <h2 className="text-lg font-semibold text-white">
                Two-Factor Authentication
              </h2>
              <p className="text-sm text-slate-400">
                Add an extra layer of protection to your account.
              </p>
            </div>
          </div>

          <div className="mb-6 flex items-center justify-between rounded-xl border border-slate-700 bg-[#0b1220] p-4">
            <div className="flex items-center gap-3">
              {enabled ? (
                <ShieldCheck className="text-emerald-400" size={24} />
              ) : (
                <ShieldAlert className="text-amber-400" size={24} />
              )}

              <div>
                <p className="font-medium text-white">
                  Authenticator App
                </p>
                <p className="text-xs text-slate-400">
                  {enabled ? "Your account is protected." : "Currently disabled."}
                </p>
              </div>
            </div>

            <span className={`rounded-full px-3 py-1 text-xs font-medium ${
              enabled
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-amber-500/10 text-amber-400"
            }`}>
              {enabled ? "Enabled" : "Disabled"}
            </span>
          </div>

          {!enabled && !qrCode && (
            <button
              onClick={handleSetup}
              disabled={loading}
              className="rounded-lg bg-cyan-500 px-5 py-3 font-medium text-white hover:bg-cyan-600 disabled:opacity-50"
            >
              {loading ? "Generating..." : "Enable 2FA"}
            </button>
          )}

          {qrCode && !enabled && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-700 p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Smartphone className="text-cyan-400" />
                  <h3 className="font-semibold text-white">
                    Scan QR Code
                  </h3>
                </div>

                <p className="mb-4 text-sm text-slate-400">
                  Open Google Authenticator or Microsoft Authenticator
                  and scan this QR code.
                </p>

                <div className="flex justify-center rounded-lg bg-white p-4">
                  <img
                    src={qrCode}
                    alt="Authenticator QR Code"
                    className="h-48 w-48"
                  />
                </div>

                <div className="mt-5">
                  <p className="mb-2 text-sm text-slate-400">
                    Or enter this key manually:
                  </p>

                  <div className="flex items-center gap-2 rounded-lg bg-[#080d18] p-3">
                    <code className="flex-1 break-all text-sm text-cyan-300">
                      {manualKey}
                    </code>

                    <button
                      type="button"
                      onClick={copyKey}
                      className="text-slate-300 hover:text-cyan-400"
                      title="Copy key"
                    >
                      <Copy size={18} />
                    </button>
                  </div>
                </div>
              </div>

              <form onSubmit={handleVerify} className="space-y-4">
                <label className="block text-sm text-slate-300">
                  Enter the 6-digit authenticator code
                </label>

                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="123456"
                  required
                  className="w-full rounded-lg border border-slate-700 bg-[#0b1220] px-4 py-3 text-white outline-none focus:border-cyan-500"
                />

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="rounded-lg bg-emerald-600 px-5 py-3 font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {loading ? "Verifying..." : "Verify & Enable 2FA"}
                </button>
              </form>
            </div>
          )}

          {enabled && (
            <form onSubmit={handleDisable} className="space-y-4">
              <p className="text-sm text-slate-400">
                To disable 2FA, confirm your password and authenticator code.
              </p>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Current password"
                required
                className="w-full rounded-lg border border-slate-700 bg-[#0b1220] px-4 py-3 text-white outline-none focus:border-cyan-500"
              />

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="6-digit authenticator code"
                required
                className="w-full rounded-lg border border-slate-700 bg-[#0b1220] px-4 py-3 text-white outline-none focus:border-cyan-500"
              />

              <button
                type="submit"
                disabled={loading || otp.length !== 6 || !password}
                className="rounded-lg bg-red-600 px-5 py-3 font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? "Disabling..." : "Disable 2FA"}
              </button>
            </form>
          )}

          {message && (
            <p className="mt-5 text-sm text-emerald-400">{message}</p>
          )}

          {error && (
            <p className="mt-5 text-sm text-red-400">{error}</p>
          )}
        </section>
      </div>
    </div>
  );
}

export default SecuritySettings;