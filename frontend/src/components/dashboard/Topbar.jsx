import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  UserRound,
  Settings,
  LogOut,
  Shield,
} from "lucide-react";
import useAuthStore from "../../features/auth/authStore";

function Topbar({ collapsed, setCollapsed, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();

  const pageNames = {
    "/dashboard": "Dashboard",
    "/settings": "Settings",
    "/profile": "My Profile",
    "/assistant": "AI Assistant",
    "/scanner": "Vulnerability Scanner",
    "/threats": "Threat Intelligence",
    "/reports": "Reports",
  };

  const currentPage = pageNames[location.pathname] || "Dashboard";

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-800 bg-[#0b1220]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      {/* Left Section */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Toggle sidebar"
        >
          <Menu size={22} />
        </button>

        <div className="hidden items-center gap-2 text-sm text-slate-400 sm:flex">
          <Shield size={17} className="text-cyan-400" />
          <span>Security Center</span>
          <span>/</span>
          <span className="font-medium text-white">{currentPage}</span>
        </div>

        <h1 className="text-lg font-semibold text-white sm:hidden">
          CyberSage
        </h1>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="hidden items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 md:flex">
          <Search size={17} className="text-slate-500" />
          <input
            type="text"
            placeholder="Search..."
            className="w-36 bg-transparent text-sm text-white outline-none placeholder:text-slate-500 lg:w-48"
          />
          <kbd className="rounded border border-slate-700 px-1.5 text-xs text-slate-500">
            /
          </kbd>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setNotificationOpen(!notificationOpen);
              setProfileOpen(false);
            }}
            className="relative rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-slate-400 hover:text-white"
            aria-label="Notifications"
          >
            <Bell size={19} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-cyan-400" />
          </button>

          {notificationOpen && (
            <div className="absolute right-0 top-14 w-72 rounded-xl border border-slate-700 bg-[#111c2e] p-4 shadow-2xl">
              <h3 className="font-semibold text-white">Notifications</h3>
              <p className="mt-3 text-sm text-slate-400">
                No new notifications.
              </p>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotificationOpen(false);
            }}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 p-2 hover:bg-slate-800"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-400/30 bg-gradient-to-br from-cyan-500/20 to-blue-600/30 text-sm font-bold text-cyan-300">
              {user?.name
                ?.trim()
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((word) => word[0].toUpperCase())
                .join("") || "U"}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-28 truncate text-sm font-medium text-white">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-slate-500">{user?.role || "Member"}</p>
            </div>

            <ChevronDown size={16} className="text-slate-400" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-14 w-56 rounded-xl border border-slate-700 bg-[#111c2e] p-2 shadow-2xl">
              <div className="border-b border-slate-700 px-3 py-2">
                <p className="truncate text-sm font-semibold text-white">
                  {user?.name || "User"}
                </p>
                <p className="truncate text-xs text-slate-400">{user?.email}</p>
              </div>

              <button
                onClick={() => {
                  setProfileOpen(false);
                  navigate("/profile");
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                <UserRound size={17} />
                My Profile
              </button>

              <button
                onClick={() => {
                  setProfileOpen(false);
                  navigate("/settings");
                }}
                className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                <Settings size={17} />
                Settings
              </button>

              <button
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
