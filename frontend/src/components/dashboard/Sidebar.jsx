import { NavLink } from "react-router-dom";
import {
  Shield,
  LayoutDashboard,
  Bot,
  ScanSearch,
  Radar,
  FileText,
  Newspaper,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "AI Assistant", path: "/assistant", icon: Bot },
  { name: "Vulnerability Scanner", path: "/scanner", icon: ScanSearch },
  { name: "Threat Intelligence", path: "/threats", icon: Radar },
  { name: "Reports", path: "/reports", icon: FileText },
  { name: "Cyber & AI News", path: "/news", icon: Newspaper },
];

function Sidebar({ collapsed, setCollapsed }) {
  return (
    <aside
      className={`fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-slate-800 bg-[#0b1220] text-slate-300 transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Logo */}
      <div
        className={`relative flex h-20 shrink-0 items-center border-b border-slate-800 px-5 ${
          collapsed ? "justify-center px-0" : "justify-between"
        }`}
      >
        <div
          className={`flex items-center gap-3 ${
            collapsed ? "justify-center" : "overflow-hidden"
          }`}
        >
          <div className="shrink-0 rounded-xl bg-cyan-500/10 p-2">
            <Shield className="h-7 w-7 text-cyan-400" />
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-white">CyberSage</h1>
              <p className="text-xs text-slate-500">AI Security Platform</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          {!collapsed && "Main Menu"}
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              title={collapsed ? item.name : ""}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-cyan-500/10 text-cyan-400 ring-1 ring-cyan-500/20"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={20} className="shrink-0" />

              {!collapsed && <span>{item.name}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Sidebar Toggle Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        aria-label={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        className="absolute -right-3 top-24 z-50 flex h-7 w-7 items-center justify-center rounded-full border border-slate-700 bg-[#111a2b] text-slate-300 shadow-lg transition-all hover:border-cyan-400 hover:bg-cyan-500/10 hover:text-cyan-400"
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      {/* Bottom Status */}
      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-800/50 p-3">
          <ShieldCheck className="shrink-0 text-emerald-400" size={22} />

          {!collapsed && (
            <div>
              <p className="text-xs font-semibold text-white">
                Security Status
              </p>
              <p className="text-xs text-emerald-400">System Ready</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
