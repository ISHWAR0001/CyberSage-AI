import { useEffect, useState } from "react";
import { ShieldCheck, Activity, AlertTriangle } from "lucide-react";
import useAuthStore from "../features/auth/authStore";
import { logoutUser } from "../features/auth/authService";
import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import StatCard from "../components/dashboard/StatCard";
import SecurityChart from "../components/dashboard/SecurityChart";
import RecentActivity from "../components/dashboard/RecentActivity";
import { useNavigate, useLocation } from "react-router-dom";
import Profile from "./Profile";
import Settings from "./Settings";
import Assistant from "./Assistant";
import Scanner from "./Scanner";
import Reports from "../components/dashboard/Reports";
import ThreatIntelligence from "../components/dashboard/ThreatIntelligence";
import News from "../components/dashboard/News";

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const isProfilePage = location.pathname === "/profile";
  const isSettingsPage = location.pathname === "/settings";
  const isAssistantPage = location.pathname === "/assistant";
  const isScannerPage = location.pathname === "/scanner";
  const isReportsPage = location.pathname === "/reports";
  const isThreatsPage = location.pathname === "/threats";
  const isNewsPage = location.pathname === "/news";
  const { user, logout } = useAuthStore();

  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem("cybersage-sidebar-collapsed") === "true";
  });

  useEffect(() => {
    localStorage.setItem("cybersage-sidebar-collapsed", collapsed);
  }, [collapsed]);

  const [errorMessage, setErrorMessage] = useState("");

  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  // Clear local session
  const clearUserSession = () => {
    logout();
    sessionStorage.clear();
    localStorage.removeItem("cybersage-auth");
  };

  // Normal logout
  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      // Complete local logout even if server request fails.
    } finally {
      localStorage.removeItem("sessionExpired");
      clearUserSession();
      navigate("/", { replace: true });
    }
  };

  // Inactivity logout
  useEffect(() => {
    let timer;

    const logoutAfterInactivity = async () => {
      try {
        await logoutUser();

        localStorage.setItem("sessionExpired", "true");

        clearUserSession();
        navigate("/", { replace: true });
      } catch {
        setErrorMessage("Unable to end the inactive session.");
      }
    };

    const resetTimer = () => {
      clearTimeout(timer);

      timer = setTimeout(logoutAfterInactivity, 15 * 60 * 1000);
    };

    const events = ["mousemove", "keydown", "click", "scroll"];

    events.forEach((event) => window.addEventListener(event, resetTimer));

    resetTimer();

    return () => {
      clearTimeout(timer);

      events.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-200">
      {/* Sidebar */}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Main Content */}
      <div
        className={`min-h-screen transition-all duration-300 ${
          collapsed ? "ml-20" : "ml-64"
        }`}
      >
        {/* Topbar */}
        <Topbar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          onLogout={() => setLogoutConfirmOpen(true)}
        />

        <main className="space-y-7 p-4 sm:p-6 lg:p-8">
          {isProfilePage ? (
            <Profile />
          ) : isSettingsPage ? (
            <Settings />
          ) : isAssistantPage ? (
            <Assistant />
          ) : isScannerPage ? (
            <Scanner />
          ) : isReportsPage ? (
            <Reports />
          ) : isThreatsPage ? (
            <ThreatIntelligence />
          ) : isNewsPage ? (
            <News />
          ) : (
            <>
              {/* Welcome Section */}
              <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-white sm:text-3xl">
                    Welcome back, {user?.name || "User"}!
                  </h1>

                  <p className="mt-2 text-sm text-slate-400">
                    Here's your cybersecurity overview.
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3">
                  <ShieldCheck className="text-emerald-400" size={20} />

                  <span className="text-sm font-medium text-emerald-400">
                    Security Center
                  </span>
                </div>
              </section>

              {/* Messages */}
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
                >
                  {errorMessage}
                </div>
              )}

              {/* Statistics */}
              <section>
                <div className="mb-5 flex items-center gap-2">
                  <Activity className="text-cyan-400" size={20} />

                  <h2 className="text-lg font-semibold text-white">
                    Security Overview
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  <StatCard
                    title="Threats Detected"
                    value="24"
                    change="+12%"
                    description="Demo data"
                    type="threats"
                    positive={false}
                  />

                  <StatCard
                    title="Vulnerabilities"
                    value="08"
                    change="-5%"
                    description="Demo data"
                    type="vulnerabilities"
                    positive={true}
                  />

                  <StatCard
                    title="Active Scans"
                    value="03"
                    change="+2"
                    description="Demo data"
                    type="scans"
                    positive={true}
                  />

                  <StatCard
                    title="Security Score"
                    value="92/100"
                    change="+8%"
                    description="Illustrative score"
                    type="score"
                    positive={true}
                  />
                </div>
              </section>

              {/* Analytics */}
              <section>
                <SecurityChart />
              </section>

              {/* Recent Activity */}
              <section>
                <RecentActivity />
              </section>
            </>
          )}
        </main>
      </div>

      {/* Normal Logout Confirmation */}
      {logoutConfirmOpen && (
        <div
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setLogoutConfirmOpen(false);
            }
          }}
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-[#111c2e] p-7 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10">
              <AlertTriangle size={27} className="text-red-400" />
            </div>

            <h2 className="text-xl font-semibold text-white">Confirm Logout</h2>

            <p className="mt-3 text-sm text-slate-400">
              Are you sure you want to logout?
            </p>

            <div className="mt-7 flex justify-center gap-3">
              <button
                onClick={async () => {
                  setLogoutConfirmOpen(false);
                  await handleLogout();
                }}
                className="rounded-lg bg-red-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-red-600"
              >
                Logout
              </button>

              <button
                onClick={() => setLogoutConfirmOpen(false)}
                className="rounded-lg border border-slate-700 px-6 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
