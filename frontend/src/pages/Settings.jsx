import {
  Palette,
  Globe,
  Bell,
  Moon,
  Sun,
  Save,
  ShieldCheck,
  Smartphone,
  Copy,
  CheckCircle2,
  Loader2,
  SlidersHorizontal,
  ChevronDown,
  Server,
  KeyRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
  getTwoFactorStatus,
  setupTwoFactor,
  verifyTwoFactorSetup,
  disableTwoFactor,
  getTrustedDevices,
  revokeTrustedDevice,
  getMyDevices,
  logoutDevice,
  logoutAllDevices,
  forgotPassword,
  changePassword,
  logoutUser,
} from "../features/auth/authService";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import useAuthStore from "../features/auth/authStore";

function Settings() {
  const [activeTab, setActiveTab] = useState(() => {
    return sessionStorage.getItem("settings-active-tab") || "preferences";
  });
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  // Change Password States
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordLoading, setPasswordLoading] = useState(false);

  const [passwordMessage, setPasswordMessage] = useState({
    type: "",
    text: "",
  });

  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const isGoogleAccount = user?.loginMethod === "google";

  // Collapsible sections
  const [twoFactorOpen, setTwoFactorOpen] = useState(false);
  const [trustedDevicesOpen, setTrustedDevicesOpen] = useState(false);

  // Trusted devices
  const [trustedDevices, setTrustedDevices] = useState([]);
  const [devicesLoading, setDevicesLoading] = useState(false);
  const [revokingDevice, setRevokingDevice] = useState("");
  const [deviceMessage, setDeviceMessage] = useState("");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [manualKey, setManualKey] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);
  const [securityMessage, setSecurityMessage] = useState("");
  const [securityError, setSecurityError] = useState("");
  const [theme, setTheme] = useState(
    () => localStorage.getItem("cybersage-theme") || "dark",
  );

  const [language, setLanguage] = useState(
    () => localStorage.getItem("cybersage-language") || "English",
  );

  const [timezone, setTimezone] = useState(
    () => localStorage.getItem("cybersage-timezone") || "Asia/Kolkata",
  );

  const [notifications, setNotifications] = useState({
    email: true,
    security: true,
    inApp: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Active sessions
  const [devices, setDevices] = useState([]);
  const [sessionsOpen, setSessionsOpen] = useState(false);
  const [sessionsLoading, setSessionsLoading] = useState(false);

  const [passwordModal, setPasswordModal] = useState({
    open: false,
    type: null,
    deviceId: null,
  });

  const [confirmPassword, setConfirmPassword] = useState("");
  const [googleCredential, setGoogleCredential] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [sessionMessage, setSessionMessage] = useState("");
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    sessionStorage.setItem("settings-active-tab", activeTab);
  }, [activeTab]);

  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const response = await getNotificationPreferences();

        setNotifications({
          email: response.notificationPreferences.email,
          security: response.notificationPreferences.security,
          inApp: response.notificationPreferences.inApp,
        });
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
            "Unable to load notification preferences.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPreferences();
  }, []);

  useEffect(() => {
    const fetchTwoFactorStatus = async () => {
      try {
        const response = await getTwoFactorStatus();
        setTwoFactorEnabled(response.enabled);
      } catch (error) {
        setSecurityError(
          error.response?.data?.message ||
            "Unable to load two-factor authentication status.",
        );
      }
    };

    fetchTwoFactorStatus();
  }, []);

  // Start authenticator setup
  const handleSetupTwoFactor = async () => {
    setTwoFactorLoading(true);
    setSecurityMessage("");
    setSecurityError("");

    try {
      const response = await setupTwoFactor();

      setQrCode(response.qrCode);
      setManualKey(response.manualEntryKey);
      setSecurityMessage("Scan the QR code using your authenticator app.");
    } catch (error) {
      setSecurityError(
        error.response?.data?.message || "Unable to start 2FA setup.",
      );
    } finally {
      setTwoFactorLoading(false);
    }
  };

  // Verify OTP and enable 2FA
  const handleVerifyTwoFactor = async (e) => {
    e.preventDefault();

    setTwoFactorLoading(true);
    setSecurityMessage("");
    setSecurityError("");

    try {
      const response = await verifyTwoFactorSetup(otp);

      setTwoFactorEnabled(true);
      setQrCode("");
      setManualKey("");
      setOtp("");
      setSecurityMessage(
        response.message || "Two-factor authentication enabled successfully.",
      );
    } catch (error) {
      setSecurityError(
        error.response?.data?.message || "Invalid authenticator code.",
      );
    } finally {
      setTwoFactorLoading(false);
    }
  };

  // Disable 2FA
  const handleDisableTwoFactor = async (e) => {
    e.preventDefault();

    setTwoFactorLoading(true);
    setSecurityMessage("");
    setSecurityError("");

    try {
      const response = await disableTwoFactor(password, otp);

      setTwoFactorEnabled(false);
      setPassword("");
      setOtp("");
      setSecurityMessage(
        response.message || "Two-factor authentication disabled.",
      );
    } catch (error) {
      setSecurityError(
        error.response?.data?.message || "Unable to disable 2FA.",
      );
    } finally {
      setTwoFactorLoading(false);
    }
  };

  // Fetch active sessions
  const fetchActiveSessions = async () => {
    try {
      setSessionsLoading(true);
      setSessionError("");

      const response = await getMyDevices();
      setDevices(response.devices || []);
    } catch (error) {
      setSessionError(
        error.response?.data?.message || "Unable to load active sessions.",
      );
    } finally {
      setSessionsLoading(false);
    }
  };

  // Open password / Google verification modal
  const openSessionModal = (type, deviceId = null) => {
    setConfirmPassword("");
    setGoogleCredential("");
    setSessionError("");
    setSessionMessage("");

    setPasswordModal({
      open: true,
      type,
      deviceId,
    });
  };

  // Close verification modal
  const closeSessionModal = () => {
    if (actionLoading) return;

    setPasswordModal({
      open: false,
      type: null,
      deviceId: null,
    });

    setConfirmPassword("");
    setGoogleCredential("");
    setSessionError("");
  };

  // Clear local authentication
  const clearUserSession = () => {
    logout();
    sessionStorage.clear();
    localStorage.removeItem("cybersage-auth");
  };

  // Handle Change Password
  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage({ type: "", text: "" });

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirm password do not match.",
      });
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordMessage({
        type: "error",
        text: "New password must be at least 8 characters long.",
      });
      return;
    }

    if (passwordForm.currentPassword === passwordForm.newPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password must be different from your current password.",
      });
      return;
    }

    setPasswordLoading(true);
    sessionStorage.setItem("passwordChangePending", "true");

    try {
      const response = await changePassword(
        passwordForm.currentPassword,
        passwordForm.newPassword,
        passwordForm.confirmPassword,
      );

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setPasswordMessage({ type: "", text: "" });
      setPasswordChangeSuccess(true);
    } catch (error) {
      sessionStorage.removeItem("passwordChangePending");
      const responseErrors = error.response?.data?.errors;

      const backendMessage =
        responseErrors?.[0]?.message || error.response?.data?.message;

      setPasswordMessage({
        type: "error",
        text: backendMessage || "Unable to change password. Please try again.",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  // Handle Forgot Password
  const handleForgotPassword = async () => {
    if (!user?.email) {
      setPasswordMessage({
        type: "error",
        text: "Your registered email address could not be found.",
      });
      return;
    }

    setForgotPasswordLoading(true);
    setPasswordMessage({ type: "", text: "" });

    try {
      const response = await forgotPassword(user.email);

      setPasswordMessage({
        type: "success",
        text:
          response.message ||
          "Password reset instructions have been sent to your registered email.",
      });
    } catch (error) {
      setPasswordMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to send password reset email.",
      });
    } finally {
      setForgotPasswordLoading(false);
    }
  };

  // Verify password / Google and logout device
  const handleSessionConfirmation = async (e) => {
    e.preventDefault();

    const confirmation = googleCredential
      ? { credential: googleCredential }
      : { password: confirmPassword };

    if (isGoogleAccount && !googleCredential) {
      setSessionError("Please verify your Google account to continue.");
      return;
    }

    if (!isGoogleAccount && !googleCredential && !confirmPassword.trim()) {
      setSessionError("Please enter your current password.");
      return;
    }

    setActionLoading(true);
    setSessionError("");

    try {
      if (passwordModal.type === "device") {
        const response = await logoutDevice(
          passwordModal.deviceId,
          confirmation,
        );

        if (response.isCurrentDevice) {
          await logoutUser().catch(() => {});

          localStorage.removeItem("sessionExpired");
          clearUserSession();
          navigate("/", { replace: true });
          return;
        }

        setDevices((previous) =>
          previous.filter((device) => device._id !== passwordModal.deviceId),
        );

        setSessionMessage("Device logged out successfully.");
      } else {
        await logoutAllDevices(confirmation);

        clearUserSession();
        localStorage.setItem("sessionExpired", "true");
        navigate("/", { replace: true });
        return;
      }

      setPasswordModal({
        open: false,
        type: null,
        deviceId: null,
      });

      setConfirmPassword("");
      setGoogleCredential("");
    } catch (error) {
      let message = "Unable to complete logout. Please try again.";

      if (error.code === "ECONNABORTED") {
        message = "The request timed out. Please try again.";
      } else if (!error.response) {
        message = "Cannot reach the server. Check that the backend is running.";
      } else {
        message =
          error.response.data?.message ||
          "Unable to complete logout. Please try again.";
      }

      setSessionError(message);
    } finally {
      setActionLoading(false);
    }
  };

  const fetchTrustedDevices = async () => {
    try {
      setDevicesLoading(true);
      setDeviceMessage("");

      const response = await getTrustedDevices();
      setTrustedDevices(response.devices || []);
    } catch (error) {
      setDeviceMessage(
        error.response?.data?.message || "Unable to load trusted devices.",
      );
    } finally {
      setDevicesLoading(false);
    }
  };

  const handleRevokeTrustedDevice = async (deviceId) => {
    const confirmed = window.confirm(
      "Are you sure you want to revoke this trusted device?",
    );

    if (!confirmed) return;

    try {
      setRevokingDevice(deviceId);
      setDeviceMessage("");

      const response = await revokeTrustedDevice(deviceId);

      setTrustedDevices((previous) =>
        previous.filter((device) => device._id !== deviceId),
      );

      setDeviceMessage(
        response.message || "Trusted device revoked successfully.",
      );
    } catch (error) {
      setDeviceMessage(
        error.response?.data?.message || "Unable to revoke this device.",
      );
    } finally {
      setRevokingDevice("");
    }
  };

  const toggleNotification = (key) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async (e) => {
    setSaving(true);
    setMessage("");

    try {
      await updateNotificationPreferences(notifications);

      localStorage.setItem("cybersage-theme", theme);
      localStorage.setItem("cybersage-language", language);
      localStorage.setItem("cybersage-timezone", timezone);

      document.documentElement.setAttribute("data-theme", theme);

      setMessage("Preferences saved successfully!");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Unable to save notification preferences.",
      );
    } finally {
      setSaving(false);
    }
  };

  const cardClass = "rounded-2xl border border-slate-800 bg-[#111a2b] p-6";

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none focus:border-cyan-500";

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <div className="min-h-screen bg-[#080d18] p-5 text-slate-200 md:p-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm text-cyan-400">ACCOUNT MANAGEMENT</p>

          <h1 className="text-3xl font-bold text-white">Settings</h1>

          <p className="mt-2 text-sm text-slate-400">
            Customize your CyberSage AI experience.
          </p>
        </div>

        {/* Settings Navigation */}
        <div className="mb-6 flex flex-wrap gap-3 border-b border-slate-800 pb-4">
          {[
            {
              id: "preferences",
              label: "Preferences",
              icon: SlidersHorizontal,
            },
            { id: "security", label: "Privacy & Security", icon: ShieldCheck },
            { id: "notifications", label: "Notifications", icon: Bell },
          ].map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "bg-cyan-500/10 text-cyan-400 ring-1 ring-cyan-500/30"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="space-y-6">
          {activeTab === "preferences" && (
            <>
              {/* Appearance */}
              <section className={cardClass}>
                <div className="mb-6 flex items-center gap-3">
                  <Palette className="text-cyan-400" size={22} />
                  <div>
                    <h2 className="font-semibold text-white">Appearance</h2>
                    <p className="text-xs text-slate-400">
                      Customize the application theme.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setTheme("dark")}
                    className={`rounded-xl border p-4 text-left transition ${
                      theme === "dark"
                        ? "border-cyan-500 bg-cyan-500/10"
                        : "border-slate-700 bg-[#0b1220]"
                    }`}
                  >
                    <Moon className="mb-3 text-cyan-400" />
                    <p className="font-medium text-white">Dark Mode</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Comfortable dark interface.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTheme("light")}
                    className={`rounded-xl border p-4 text-left transition ${
                      theme === "light"
                        ? "border-cyan-500 bg-cyan-500/10"
                        : "border-slate-700 bg-[#0b1220]"
                    }`}
                  >
                    <Sun className="mb-3 text-amber-400" />
                    <p className="font-medium text-white">Light Mode</p>
                    <p className="mt-1 text-xs text-slate-400">
                      A brighter interface.
                    </p>
                  </button>
                </div>
              </section>

              {/* Language and Region */}
              <section className={cardClass}>
                <div className="mb-6 flex items-center gap-3">
                  <Globe className="text-cyan-400" size={22} />
                  <div>
                    <h2 className="font-semibold text-white">
                      Language & Region
                    </h2>
                    <p className="text-xs text-slate-400">
                      Set your preferred language and timezone.
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-slate-300">
                      Language
                    </label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className={inputClass}
                    >
                      <option>English</option>
                      <option>Hindi</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-300">
                      Timezone
                    </label>
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className={inputClass}
                    >
                      <option value="Asia/Kolkata">India (Asia/Kolkata)</option>
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">America/New_York</option>
                      <option value="Europe/London">Europe/London</option>
                    </select>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* Privacy & Security */}
          {activeTab === "security" && (
            <>
              {/* Active Sessions */}
              <section className={cardClass}>
                <button
                  type="button"
                  onClick={() => {
                    const nextState = !sessionsOpen;
                    setSessionsOpen(nextState);

                    if (nextState) {
                      fetchActiveSessions();
                    }
                  }}
                  aria-expanded={sessionsOpen}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <div className="flex items-center gap-3">
                    <Smartphone className="text-cyan-400" size={24} />
                    <div>
                      <h2 className="font-semibold text-white">
                        Active Sessions
                      </h2>
                      <p className="mt-1 text-sm text-slate-400">
                        Manage devices currently connected to your account.
                      </p>
                    </div>
                  </div>

                  <ChevronDown
                    size={20}
                    className={`shrink-0 text-slate-400 transition-transform duration-300 ${
                      sessionsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {sessionsOpen && (
                  <div className="mt-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm text-slate-400">
                        Review and manage your active login sessions.
                      </p>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={fetchActiveSessions}
                          disabled={sessionsLoading}
                          className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-cyan-400 hover:bg-slate-800 disabled:opacity-50"
                        >
                          {sessionsLoading ? "Loading..." : "Refresh"}
                        </button>

                        <button
                          type="button"
                          onClick={() => openSessionModal("all")}
                          disabled={sessionsLoading || devices.length === 0}
                          className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400 hover:bg-red-500/20 disabled:opacity-40"
                        >
                          Logout All Devices
                        </button>
                      </div>
                    </div>

                    {sessionMessage && (
                      <p className="text-sm text-emerald-400">
                        {sessionMessage}
                      </p>
                    )}

                    {sessionError && !passwordModal.open && (
                      <p className="text-sm text-red-400">{sessionError}</p>
                    )}

                    {sessionsLoading ? (
                      <p className="text-sm text-slate-400">
                        Loading active sessions...
                      </p>
                    ) : devices.length === 0 ? (
                      <p className="rounded-xl border border-slate-700 bg-[#0b1220] p-4 text-sm text-slate-400">
                        No active sessions found.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {devices.map((device) => (
                          <div
                            key={device._id}
                            className="flex flex-col justify-between gap-4 rounded-xl border border-slate-700 bg-[#0b1220] p-4 sm:flex-row sm:items-center"
                          >
                            <div className="flex items-center gap-3">
                              <Server className="text-cyan-400" size={22} />

                              <div>
                                <p className="text-sm font-medium text-white">
                                  {device.deviceInfo || "Unknown Device"}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  IP: {device.ipAddress || "Unknown IP"}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                  Last activity:{" "}
                                  {device.lastActivity
                                    ? new Date(
                                        device.lastActivity,
                                      ).toLocaleString()
                                    : "Unknown"}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                openSessionModal("device", device._id)
                              }
                              className="rounded-lg border border-red-500/20 px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10"
                            >
                              Logout Device
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Change Password Section */}
              <section className="rounded-2xl border border-slate-800 bg-[#111a2b] overflow-hidden">
                <button
                  onClick={() => setChangePasswordOpen(!changePasswordOpen)}
                  className="flex w-full items-center justify-between gap-4 p-6 text-left transition hover:bg-slate-800/30"
                >
                  <div className="flex items-center gap-4">
                    <KeyRound className="h-6 w-6 shrink-0 text-cyan-400" />

                    <div>
                      <h3 className="font-semibold text-white">
                        Change Password
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        Update your account password and keep your account
                        secure.
                      </p>
                    </div>
                  </div>

                  <ChevronDown
                    className={`w-5 h-5 text-gray-400 transition-transform ${
                      changePasswordOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {changePasswordOpen && (
                  <div className="border-t border-slate-800 p-6">
                    {isGoogleAccount ? (
                      <div className="space-y-4">
                        <p className="text-sm text-gray-300">
                          Your account is currently using Google Sign-In. You
                          can set or reset a password using your registered
                          email address.
                        </p>

                        <button
                          type="button"
                          onClick={handleForgotPassword}
                          disabled={forgotPasswordLoading}
                          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                        >
                          {forgotPasswordLoading
                            ? "Sending reset link..."
                            : "Send Password Reset Link"}
                        </button>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleChangePassword}
                        className="space-y-4"
                      >
                        <div>
                          <label className="block text-sm text-gray-300 mb-2">
                            Current Password
                          </label>
                          <input
                            type="password"
                            required
                            autoComplete="current-password"
                            value={passwordForm.currentPassword}
                            onChange={(e) =>
                              setPasswordForm({
                                ...passwordForm,
                                currentPassword: e.target.value,
                              })
                            }
                            className="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-blue-500"
                            placeholder="Enter current password"
                          />
                        </div>

                        <div>
                          <label className="block text-sm text-gray-300 mb-2">
                            New Password
                          </label>
                          <input
                            type="password"
                            required
                            minLength={8}
                            autoComplete="new-password"
                            value={passwordForm.newPassword}
                            onChange={(e) =>
                              setPasswordForm({
                                ...passwordForm,
                                newPassword: e.target.value,
                              })
                            }
                            className="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-blue-500"
                            placeholder="Enter new password"
                          />
                        </div>

                        <div>
                          <label className="block text-sm text-gray-300 mb-2">
                            Confirm New Password
                          </label>
                          <input
                            type="password"
                            required
                            minLength={8}
                            autoComplete="new-password"
                            value={passwordForm.confirmPassword}
                            onChange={(e) =>
                              setPasswordForm({
                                ...passwordForm,
                                confirmPassword: e.target.value,
                              })
                            }
                            className="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-blue-500"
                            placeholder="Confirm new password"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                          <button
                            type="button"
                            onClick={handleForgotPassword}
                            disabled={forgotPasswordLoading}
                            className="text-sm text-blue-400 hover:text-blue-300 text-left disabled:opacity-50"
                          >
                            {forgotPasswordLoading
                              ? "Sending reset link..."
                              : "Forgot your current password?"}
                          </button>

                          <button
                            type="submit"
                            disabled={passwordLoading}
                            className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                          >
                            {passwordLoading
                              ? "Updating..."
                              : "Update Password"}
                          </button>
                        </div>
                      </form>
                    )}

                    {passwordMessage.text && (
                      <p
                        className={`mt-4 text-sm ${
                          passwordMessage.type === "success"
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {passwordMessage.text}
                      </p>
                    )}
                  </div>
                )}
              </section>

              {/* Two-Factor Authentication */}
              <section className={cardClass}>
                <button
                  type="button"
                  onClick={() => setTwoFactorOpen((previous) => !previous)}
                  aria-expanded={twoFactorOpen}
                  className={`flex w-full items-center justify-between gap-4 text-left ${
                    twoFactorOpen ? "mb-6" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="text-cyan-400" size={24} />
                    <div>
                      <h2 className="font-semibold text-white">
                        Two-Factor Authentication
                      </h2>
                      <p className="mt-1 text-sm text-slate-400">
                        Add an extra layer of protection to your account.
                      </p>
                    </div>
                  </div>

                  <ChevronDown
                    size={20}
                    className={`shrink-0 text-slate-400 transition-transform duration-300 ${
                      twoFactorOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {twoFactorOpen && (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-700 bg-[#0b1220] p-4">
                      <div className="flex items-center gap-3">
                        <Smartphone className="text-cyan-400" size={24} />
                        <div>
                          <p className="font-medium text-white">
                            Authenticator App
                          </p>
                          <p className="text-xs text-slate-400">
                            Use Google Authenticator, Microsoft Authenticator,
                            or Authy.
                          </p>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          twoFactorEnabled
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {twoFactorEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>

                    {securityMessage && (
                      <p className="mt-4 text-sm text-emerald-400">
                        {securityMessage}
                      </p>
                    )}

                    {securityError && (
                      <p className="mt-4 text-sm text-red-400">
                        {securityError}
                      </p>
                    )}

                    {!twoFactorEnabled && !qrCode && (
                      <button
                        type="button"
                        onClick={handleSetupTwoFactor}
                        disabled={twoFactorLoading}
                        className="mt-5 flex items-center gap-2 rounded-lg bg-cyan-600 px-5 py-3 text-sm font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
                      >
                        {twoFactorLoading && (
                          <Loader2 size={17} className="animate-spin" />
                        )}
                        Enable Two-Factor Authentication
                      </button>
                    )}

                    {!twoFactorEnabled && qrCode && (
                      <div className="mt-6 space-y-5">
                        <div>
                          <h3 className="font-semibold text-white">
                            Step 1: Scan QR Code
                          </h3>
                          <p className="mt-1 text-sm text-slate-400">
                            Open your authenticator app and scan this QR code.
                          </p>

                          <div className="mt-4 inline-block rounded-xl bg-white p-3">
                            <img
                              src={qrCode}
                              alt="Authenticator QR Code"
                              className="h-48 w-48"
                            />
                          </div>
                        </div>

                        <div>
                          <p className="mb-2 text-sm font-medium text-white">
                            Or enter this setup key manually:
                          </p>

                          <div className="flex flex-wrap items-center gap-3">
                            <code className="break-all rounded-lg bg-[#0b1220] p-3 text-sm text-cyan-300">
                              {manualKey}
                            </code>

                            <button
                              type="button"
                              onClick={() =>
                                navigator.clipboard.writeText(manualKey)
                              }
                              className="rounded-lg border border-slate-700 p-3 text-slate-300 hover:bg-slate-800"
                              title="Copy setup key"
                            >
                              <Copy size={17} />
                            </button>
                          </div>
                        </div>

                        <form
                          onSubmit={handleVerifyTwoFactor}
                          className="space-y-3"
                        >
                          <h3 className="font-semibold text-white">
                            Step 2: Verify Authenticator Code
                          </h3>

                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            pattern="[0-9]{6}"
                            value={otp}
                            onChange={(e) =>
                              setOtp(e.target.value.replace(/\D/g, ""))
                            }
                            placeholder="Enter 6-digit code"
                            required
                            className={inputClass}
                          />

                          <button
                            type="submit"
                            disabled={twoFactorLoading || otp.length !== 6}
                            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                          >
                            {twoFactorLoading && (
                              <Loader2 size={17} className="animate-spin" />
                            )}
                            Verify & Enable 2FA
                          </button>
                        </form>
                      </div>
                    )}

                    {twoFactorEnabled && (
                      <form
                        onSubmit={handleDisableTwoFactor}
                        className="mt-6 space-y-4"
                      >
                        <p className="text-sm text-slate-400">
                          To disable 2FA, confirm your account password and
                          enter the current code from your authenticator app.
                        </p>

                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Account password"
                          required
                          className={inputClass}
                        />

                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          pattern="[0-9]{6}"
                          value={otp}
                          onChange={(e) =>
                            setOtp(e.target.value.replace(/\D/g, ""))
                          }
                          placeholder="6-digit authenticator code"
                          required
                          className={inputClass}
                        />

                        <button
                          type="submit"
                          disabled={
                            twoFactorLoading || otp.length !== 6 || !password
                          }
                          className="rounded-lg border border-red-500/40 px-5 py-3 text-sm font-semibold text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                        >
                          {twoFactorLoading ? "Processing..." : "Disable 2FA"}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </section>

              <section className={cardClass}>
                <button
                  type="button"
                  onClick={() => {
                    const nextState = !trustedDevicesOpen;
                    setTrustedDevicesOpen(nextState);

                    if (nextState) {
                      fetchTrustedDevices();
                    }
                  }}
                  aria-expanded={trustedDevicesOpen}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <div className="flex items-center gap-3">
                    <Smartphone className="text-cyan-400" size={24} />
                    <div>
                      <h2 className="font-semibold text-white">
                        Trusted Devices
                      </h2>
                      <p className="mt-1 text-sm text-slate-400">
                        Manage devices approved to access your account.
                      </p>
                    </div>
                  </div>

                  <ChevronDown
                    size={20}
                    className={`shrink-0 text-slate-400 transition-transform duration-300 ${
                      trustedDevicesOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {trustedDevicesOpen && (
                  <div className="mt-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm text-slate-400">
                        Devices you have trusted for future logins.
                      </p>

                      <button
                        type="button"
                        onClick={fetchTrustedDevices}
                        disabled={devicesLoading}
                        className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-cyan-400 hover:bg-slate-800 disabled:opacity-50"
                      >
                        {devicesLoading ? "Loading..." : "Refresh"}
                      </button>
                    </div>

                    {deviceMessage && (
                      <p className="text-sm text-cyan-400">{deviceMessage}</p>
                    )}

                    {devicesLoading ? (
                      <p className="text-sm text-slate-400">
                        Loading trusted devices...
                      </p>
                    ) : trustedDevices.length === 0 ? (
                      <p className="rounded-xl border border-slate-700 bg-[#0b1220] p-4 text-sm text-slate-400">
                        No trusted devices found.
                      </p>
                    ) : (
                      trustedDevices.map((device) => (
                        <div
                          key={device._id}
                          className="flex flex-col justify-between gap-4 rounded-xl border border-slate-700 bg-[#0b1220] p-4 sm:flex-row sm:items-center"
                        >
                          <div className="space-y-1">
                            <p className="font-medium text-white">
                              {device.deviceInfo || "Unknown Device"}
                            </p>

                            <p className="text-xs text-slate-400">
                              IP Address: {device.ipAddress || "Unavailable"}
                            </p>

                            <p className="text-xs text-slate-400">
                              Last Used:{" "}
                              {device.lastUsedAt
                                ? new Date(device.lastUsedAt).toLocaleString()
                                : "Unavailable"}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleRevokeTrustedDevice(device._id)
                            }
                            disabled={revokingDevice === device._id}
                            className="rounded-lg border border-red-500/40 px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                          >
                            {revokingDevice === device._id
                              ? "Revoking..."
                              : "Revoke"}
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </section>
            </>
          )}

          {/* Notifications */}
          {activeTab === "notifications" && (
            <section className={cardClass}>
              <div className="mb-6 flex items-center gap-3">
                <Bell className="text-cyan-400" size={22} />
                <div>
                  <h2 className="font-semibold text-white">Notifications</h2>
                  <p className="text-xs text-slate-400">
                    Control which notifications you receive.
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {loading ? (
                  <p className="text-sm text-slate-400">
                    Loading notification preferences...
                  </p>
                ) : (
                  [
                    {
                      key: "email",
                      title: "Email Notifications",
                      description: "Receive updates through email.",
                    },
                    {
                      key: "security",
                      title: "Security Alerts",
                      description:
                        "Get alerts about suspicious account activity.",
                    },
                    {
                      key: "inApp",
                      title: "In-App Notifications",
                      description: "Receive notifications inside CyberSage AI.",
                    },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {item.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={notifications[item.key]}
                        onClick={() => toggleNotification(item.key)}
                        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                          notifications[item.key]
                            ? "bg-cyan-500"
                            : "bg-slate-600"
                        }`}
                      >
                        <span
                          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                            notifications[item.key] ? "left-6" : "left-1"
                          }`}
                        />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {/* Save */}
          {activeTab !== "security" && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-6">
              <p className="text-sm text-emerald-400">{message}</p>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving || loading}
                className="flex items-center gap-2 rounded-lg bg-cyan-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Preferences"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Session Logout Verification Modal */}
      {passwordModal.open && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm">
          <form
            onSubmit={handleSessionConfirmation}
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#111a2b] p-6 text-white shadow-2xl"
          >
            <h2 className="text-xl font-semibold">
              {isGoogleAccount
                ? "Verify with Google to Log Out"
                : "Confirm Your Password"}
            </h2>

            <p className="mt-3 text-sm text-slate-400">
              {passwordModal.type === "all"
                ? "This will log you out from all devices."
                : "This will log out the selected device."}
            </p>

            {!isGoogleAccount && (
              <>
                <label className="mt-5 block text-sm text-slate-300">
                  Current password
                </label>

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-3 text-white outline-none focus:border-cyan-500"
                />

                <p className="my-4 text-sm text-slate-400">
                  Or verify your Google account:
                </p>
              </>
            )}

            <GoogleLogin
              text="continue_with"
              onSuccess={(response) => {
                setGoogleCredential(response.credential || "");
                setSessionError("");
              }}
              onError={() => {
                setSessionError(
                  "Google verification failed. Please try again.",
                );
              }}
            />

            {sessionError && (
              <p role="alert" className="mt-3 text-sm text-red-400">
                {sessionError}
              </p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={
                  actionLoading || (isGoogleAccount && !googleCredential)
                }
                className="flex-1 rounded-lg bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
              >
                {actionLoading ? "Verifying..." : "Confirm Logout"}
              </button>

              <button
                type="button"
                onClick={closeSessionModal}
                disabled={actionLoading}
                className="rounded-lg border border-slate-700 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Password Change Success Modal */}
      {passwordChangeSuccess && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-emerald-500/30 bg-[#111a2b] p-8 text-center shadow-2xl">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10">
              <CheckCircle2 size={36} className="text-emerald-400" />
            </div>

            <h2 className="text-2xl font-bold text-white">
              Password Changed Successfully!
            </h2>

            <p className="mt-3 text-sm text-slate-400">
              Your password has been updated successfully. Please log in again
              using your new password.
            </p>

            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem("passwordChangePending");
                setPasswordChangeSuccess(false);
                clearUserSession();
                localStorage.removeItem("sessionExpired");
                navigate("/", { replace: true });
              }}
              className="mt-7 w-full rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-500"
            >
              Login Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;
