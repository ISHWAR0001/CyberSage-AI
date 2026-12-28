import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuthStore from "../features/auth/authStore";
import { GoogleLogin } from "@react-oauth/google";
import { socket } from "../socket";
import {
  loginUser,
  googleLogin,
  completeGoogleRegistration,
  verifyTwoFactorLogin,
  getLoginApprovalStatus,
  completeApprovedLogin,
} from "../features/auth/authService";
import { Shield, Loader2 } from "lucide-react";

function Login() {
  const navigate = useNavigate();

  const { setAuth, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", {
        replace: true,
      });
    }
  }, [isAuthenticated, navigate]);

  const [sessionMessage, setSessionMessage] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Google Profile Completion
  const [googleOnboardingToken, setGoogleOnboardingToken] = useState("");

  const [googleProfileData, setGoogleProfileData] = useState({
    dateOfBirth: "",
    professionalRole: "Student",
    otherProfessionalRole: "",
  });

  const [isCompletingGoogleRegistration, setIsCompletingGoogleRegistration] =
    useState(false);

  const [googleRegistrationError, setGoogleRegistrationError] = useState("");

  useEffect(() => {
    const expired = localStorage.getItem("sessionExpired");

    if (expired === "true") {
      setSessionMessage(
        "Session expired due to inactivity. Please login again.",
      );

      localStorage.removeItem("sessionExpired");
    }
  }, []);

  const [challengeToken, setChallengeToken] = useState("");
  const [loginMethod, setLoginMethod] = useState("password");
  const [otp, setOtp] = useState("");
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const [deviceApprovalToken, setDeviceApprovalToken] = useState("");
  const [approvalMessage, setApprovalMessage] = useState("");
  const [approvalError, setApprovalError] = useState("");
  const [checkingApproval, setCheckingApproval] = useState(false);

  const approvalCompleted = useRef(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleGoogleProfileChange = (e) => {
    const { name, value } = e.target;

    setGoogleProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSigningIn) return;

    setIsSigningIn(true);

    try {
      if (!socket.connected) {
        await new Promise((resolve, reject) => {
          const onConnect = () => {
            cleanup();
            resolve();
          };

          const onError = (error) => {
            cleanup();
            reject(error);
          };

          const cleanup = () => {
            socket.off("connect", onConnect);
            socket.off("connect_error", onError);
          };

          socket.once("connect", onConnect);
          socket.once("connect_error", onError);
          socket.connect();
        });
      }

      const socketId = socket.id;

      const response = await loginUser({
        ...formData,
        socketId,
      });

      if (response.requiresTwoFactor) {
        setLoginMethod("password");
        setChallengeToken(response.challengeToken);
        return;
      }

      if (response.requiresDeviceApproval) {
        approvalCompleted.current = false;
        setLoginMethod("password");
        setDeviceApprovalToken(response.approvalToken);
        return;
      }

      setAuth({
        ...response,
        user: {
          ...response.user,
          loginMethod: "password",
        },
      });
      navigate("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      alert(error.response?.data?.message || error.message || "Login failed");
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      alert("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setVerifyingOtp(true);

      const response = await verifyTwoFactorLogin(challengeToken, otp);

      if (response.requiresDeviceApproval) {
        approvalCompleted.current = false;
        setDeviceApprovalToken(response.approvalToken);
        setChallengeToken("");
        setOtp("");
        return;
      }

      setAuth({
        ...response,
        user: {
          ...response.user,
          loginMethod: response.user?.loginMethod || loginMethod,
        },
      });

      navigate("/dashboard");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "OTP verification failed. Please try again.",
      );
    } finally {
      setVerifyingOtp(false);
    }
  };

  useEffect(() => {
    if (!deviceApprovalToken) return;

    let active = true;
    let checking = false;

    setApprovalMessage("Waiting for approval from your registered email...");
    setApprovalError("");
    setCheckingApproval(true);

    const checkApproval = async () => {
      if (checking || !active || approvalCompleted.current) return;

      checking = true;

      try {
        const statusResponse =
          await getLoginApprovalStatus(deviceApprovalToken);

        if (!active) return;

        if (statusResponse.status === "approved") {
          approvalCompleted.current = true;

          setApprovalMessage("Login approved. Completing your login...");

          const response = await completeApprovedLogin(deviceApprovalToken);

          if (!active) return;

          setAuth({
            ...response,
            user: {
              ...response.user,
              loginMethod: response.user?.loginMethod || loginMethod,
            },
          });

          navigate("/dashboard", { replace: true });
        } else if (statusResponse.status === "rejected") {
          setApprovalError(
            "Login request was rejected or expired. Please try again.",
          );
          setDeviceApprovalToken("");
          setCheckingApproval(false);
        }
      } catch (error) {
        if (!active) return;

        setApprovalError(
          error.response?.data?.message ||
            "Unable to check login approval. Please try again.",
        );

        setDeviceApprovalToken("");
        setCheckingApproval(false);
      } finally {
        checking = false;
      }
    };

    checkApproval();

    const intervalId = setInterval(checkApproval, 3000);

    return () => {
      active = false;
      clearInterval(intervalId);
    };
  }, [deviceApprovalToken, setAuth, navigate, loginMethod]);

  useEffect(() => {
    socket.on("connect", () => {
      console.log("SOCKET ID =", socket.id);
    });

    return () => {
      socket.off("connect");
    };
  }, []);

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      if (!socket.connected) {
        await new Promise((resolve, reject) => {
          const onConnect = () => {
            cleanup();
            resolve();
          };

          const onError = (error) => {
            cleanup();
            reject(error);
          };

          const cleanup = () => {
            socket.off("connect", onConnect);
            socket.off("connect_error", onError);
          };

          socket.once("connect", onConnect);
          socket.once("connect_error", onError);
          socket.connect();
        });
      }

      const response = await googleLogin(
        credentialResponse.credential,
        socket.id,
      );

      if (response.requiresProfileCompletion) {
        setGoogleOnboardingToken(response.onboardingToken);
        setGoogleRegistrationError("");
        setGoogleProfileData({
          dateOfBirth: "",
          professionalRole: "Student",
          otherProfessionalRole: "",
        });
        return;
      }

      if (response.requiresTwoFactor) {
        setLoginMethod("google");
        setChallengeToken(response.challengeToken);
        return;
      }

      if (response.requiresDeviceApproval) {
        setLoginMethod("google");
        approvalCompleted.current = false;
        setDeviceApprovalToken(response.approvalToken);
        return;
      }

      setAuth({
        ...response,
        user: {
          ...response.user,
          loginMethod: "google",
        },
      });

      navigate("/dashboard");
    } catch (error) {
      alert(
        error.response?.data?.message || error.message || "Google Login Failed",
      );
    }
  };

  const handleCompleteGoogleRegistration = async (e) => {
    e.preventDefault();

    try {
      setIsCompletingGoogleRegistration(true);
      setGoogleRegistrationError("");

      // Ensure Socket.IO is connected
      if (!socket.connected) {
        await new Promise((resolve, reject) => {
          const onConnect = () => {
            cleanup();
            resolve();
          };

          const onError = (error) => {
            cleanup();
            reject(error);
          };

          const cleanup = () => {
            socket.off("connect", onConnect);
            socket.off("connect_error", onError);
          };

          socket.once("connect", onConnect);
          socket.once("connect_error", onError);
          socket.connect();
        });
      }

      const response = await completeGoogleRegistration({
        onboardingToken: googleOnboardingToken,
        dateOfBirth: googleProfileData.dateOfBirth,
        professionalRole: googleProfileData.professionalRole,
        otherProfessionalRole: googleProfileData.otherProfessionalRole,
        socketId: socket.id,
      });

      if (response.requiresDeviceApproval) {
        setLoginMethod("google");
        approvalCompleted.current = false;
        setApprovalMessage(response.message || "");
        setApprovalError("");
        setGoogleOnboardingToken("");
        setDeviceApprovalToken(response.approvalToken);
        return;
      }

      setGoogleRegistrationError(
        "Registration completed, but device approval was not initiated. Please contact support.",
      );
    } catch (error) {
      setGoogleRegistrationError(
        error.response?.data?.message ||
          error.message ||
          "Google registration failed. Please try again.",
      );
    } finally {
      setIsCompletingGoogleRegistration(false);
    }
  };

  return (
    <div
      className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#080f1d] bg-cover bg-center bg-no-repeat px-4 py-2"
      style={{
        backgroundImage: "url('/images/cyber-shield.jpg')",
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-[#050b18]/65" />

      {/* Background effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-600/10 blur-[120px]" />

      {/* Remaining content unchanged */}

      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-2">
        {/* Branding */}
        <div className="mb-1 text-center">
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

        {/* Authentication Card */}
        <div className="w-full rounded-2xl border border-slate-800 bg-[#111c2e]/95 p-4 shadow-2xl sm:p-5">
          {sessionMessage && (
            <div className="mb-5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
              {sessionMessage}
            </div>
          )}

          {googleOnboardingToken ? (
            <form
              onSubmit={handleCompleteGoogleRegistration}
              className="space-y-4"
            >
              <div className="text-center">
                <Shield size={38} className="mx-auto mb-3 text-cyan-400" />

                <h2 className="text-2xl font-bold text-white">
                  Complete Your Profile
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  Just a few more details to create your CyberSage account.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Date of Birth
                </label>

                <input
                  type="date"
                  name="dateOfBirth"
                  value={googleProfileData.dateOfBirth}
                  onChange={handleGoogleProfileChange}
                  max={new Date().toISOString().split("T")[0]}
                  required
                  className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Professional Role
                </label>

                <select
                  name="professionalRole"
                  value={googleProfileData.professionalRole}
                  onChange={handleGoogleProfileChange}
                  required
                  className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-white outline-none focus:border-cyan-400"
                >
                  <option value="Student">Student</option>
                  <option value="Developer">Developer</option>
                  <option value="Security Analyst">Security Analyst</option>
                  <option value="Penetration Tester">Penetration Tester</option>
                  <option value="Security Researcher">
                    Security Researcher
                  </option>
                  <option value="IT Professional">IT Professional</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {googleProfileData.professionalRole === "Other" && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Specify Your Professional Role
                  </label>

                  <input
                    type="text"
                    name="otherProfessionalRole"
                    value={googleProfileData.otherProfessionalRole}
                    onChange={handleGoogleProfileChange}
                    placeholder="Enter your professional role"
                    required
                    className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-white outline-none focus:border-cyan-400"
                  />
                </div>
              )}

              {googleRegistrationError && (
                <p className="text-sm text-red-400">
                  {googleRegistrationError}
                </p>
              )}

              <button
                type="submit"
                disabled={isCompletingGoogleRegistration}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 font-semibold text-[#07111e] transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isCompletingGoogleRegistration ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  "Complete Registration"
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setGoogleOnboardingToken("");
                  setGoogleRegistrationError("");
                }}
                className="w-full text-sm text-slate-400 transition hover:text-cyan-400"
              >
                Back to Login
              </button>
            </form>
          ) : deviceApprovalToken ? (
            <div className="py-5 text-center">
              <Shield size={42} className="mx-auto mb-5 text-cyan-400" />
              <h2 className="text-2xl font-bold text-white">
                Device Login Approval
              </h2>
              <p className="mt-3 text-sm text-slate-400">{approvalMessage}</p>

              {checkingApproval && (
                <p className="mt-4 text-sm text-cyan-300">
                  Please approve this login using the link sent to your email.
                </p>
              )}

              {approvalError && (
                <p className="mt-4 text-sm text-red-400">{approvalError}</p>
              )}
            </div>
          ) : challengeToken ? (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="text-center">
                <Shield size={38} className="mx-auto mb-3 text-cyan-400" />
                <h2 className="text-2xl font-bold text-white">
                  Two-Factor Authentication
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Enter the 6-digit code from your authenticator app.
                </p>
              </div>

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                required
                className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-center text-xl tracking-[0.5em] text-white outline-none transition focus:border-cyan-400"
              />

              <button
                type="submit"
                disabled={verifyingOtp}
                className="w-full rounded-xl bg-cyan-500 py-3 font-semibold text-[#07111e] transition hover:bg-cyan-400 disabled:opacity-50"
              >
                {verifyingOtp ? "Verifying..." : "Verify & Login"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setChallengeToken("");
                  setOtp("");
                }}
                className="w-full text-sm text-slate-400 transition hover:text-cyan-400"
              >
                Back to Login
              </button>
            </form>
          ) : (
            <>
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Sign in to access your security dashboard.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-2.5 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10"
                  />
                </div>

                <div className="flex justify-end">
                  <Link
                    to="/forgot-password"
                    className="text-sm text-cyan-400 transition hover:text-cyan-300"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={isSigningIn}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 font-semibold text-[#07111e] shadow-lg shadow-cyan-500/10 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSigningIn ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </form>

              <div className="my-4 flex items-center gap-4">
                <div className="h-px flex-1 bg-slate-700" />
                <span className="text-xs uppercase tracking-wider text-slate-500">
                  Or continue with
                </span>
                <div className="h-px flex-1 bg-slate-700" />
              </div>

              <div className="overflow-hidden rounded-xl">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => alert("Google Login Failed")}
                  theme="filled_black"
                  shape="rectangular"
                  size="large"
                  width="400"
                />
              </div>

              <p className="mt-4 text-center text-sm text-slate-400">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  Create Account
                </Link>
              </p>
            </>
          )}
        </div>

        <p className="mt-2 text-center text-xs text-slate-600">
          Protected by CyberSage Security Systems
        </p>
      </div>
    </div>
  );
}

export default Login;
