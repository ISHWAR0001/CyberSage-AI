import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Shield,
  LockKeyhole,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";

import { resetPassword } from "../features/auth/authService";

function ResetPassword() {
  const { token } = useParams();

  const [successMessage, setSuccessMessage] = useState(() => {
    return sessionStorage.getItem(`passwordResetCompleted-${token}`) === "true"
      ? "Password reset successful! Please log in again from your original tab using your new password."
      : "";
  });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Password and Confirm Password do not match.");
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      await resetPassword(token, formData);

      const message =
        "Password reset successful! Please log in again from your original tab using your new password.";

      sessionStorage.setItem(`passwordResetCompleted-${token}`, "true");

      setSuccessMessage(message);

      setFormData({
        password: "",
        confirmPassword: "",
      });

      // Notify the original tab.
      localStorage.setItem("cybersage-password-reset", Date.now().toString());
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Reset Password Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-x-clip bg-[#080f1d] bg-cover bg-center bg-no-repeat px-4 py-6"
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

        {/* Reset Password Card */}
        <div className="w-full rounded-2xl border border-slate-800 bg-[#111c2e]/95 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
          {successMessage ? (
            <div className="py-5 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-500/10">
                <CheckCircle2 size={36} className="text-emerald-400" />
              </div>

              <h2 className="text-2xl font-bold text-white">
                Password Reset Successful!
              </h2>

              <p className="mt-3 text-sm leading-6 text-emerald-400">
                {successMessage}
              </p>
            </div>
          ) : (
            <>
              {/* Heading */}
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white">
                  Reset Password
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Create a new strong password to secure your CyberSage AI
                  account.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* New Password */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    New Password
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-700 bg-[#0b1220] px-3 transition focus-within:border-cyan-400">
                    <LockKeyhole
                      size={18}
                      className="shrink-0 text-slate-500"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Enter new password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      className="w-full bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-slate-500 transition hover:text-cyan-400"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Confirm New Password
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-700 bg-[#0b1220] px-3 transition focus-within:border-cyan-400">
                    <LockKeyhole
                      size={18}
                      className="shrink-0 text-slate-500"
                    />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Confirm your new password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      autoComplete="new-password"
                      className="w-full bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="text-slate-500 transition hover:text-cyan-400"
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Error Message */}
                {errorMessage && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-3 text-sm text-red-400">
                    {errorMessage}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 font-semibold text-slate-950 shadow-lg shadow-cyan-500/10 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Resetting Password...
                    </>
                  ) : (
                    <>
                      <LockKeyhole size={18} />
                      Reset Password
                    </>
                  )}
                </button>
              </form>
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

export default ResetPassword;
