import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ShieldAlert,
  FileText,
  ScrollText,
  Workflow,
  Users,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getRecentNewAlertsCount } from "../../api/alertApi";
import SidebarNotes from "./SidebarNotes";

const navItemClass = ({ isActive }) =>
  `group relative w-full h-9 flex items-center px-2.5 rounded-xl text-xs font-bold border transition-colors duration-150 ${
    isActive
      ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20 shadow-sm"
      : "border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80"
  }`;

const tooltipClass =
  "pointer-events-none absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 -translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 z-50 px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-slate-50 text-[11px] font-semibold whitespace-nowrap shadow-lg border border-slate-700/60";

export default function Sidebar() {
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";
  const [newCount, setNewCount] = useState(0);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem("soc_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("soc_sidebar_collapsed", String(isCollapsed));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, [isCollapsed]);

  const fetchCount = async () => {
    try {
      const res = await getRecentNewAlertsCount();
      if (res.success) {
        setNewCount(res.count ?? 0);
      }
    } catch {
      // Bỏ qua lỗi kết nối tạm thời
    }
  };

  useEffect(() => {
    fetchCount();
    // Tự động kiểm tra và reload bộ đếm mỗi 1 giờ
    const interval = setInterval(fetchCount, 60 * 60 * 1000);

    // Lắng nghe sự kiện tức thời khi sinh cảnh báo hoặc xử lý xong
    const handleUpdate = () => fetchCount();
    window.addEventListener("alertCountChanged", handleUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener("alertCountChanged", handleUpdate);
    };
  }, []);

  const labelClass = `whitespace-nowrap overflow-hidden transition-all duration-300 ${
    isCollapsed ? "w-0 opacity-0 ml-0" : "flex-1 opacity-100 ml-2.5"
  }`;

  return (
    <aside
      className={`${
        isCollapsed ? "w-18" : "w-64"
      } relative z-20 border-r border-slate-300 dark:border-slate-800/80 bg-white dark:bg-[#070b14] p-4 flex flex-col md:flex shrink-0 transition-[width,background-color,border-color] duration-300 ease-in-out h-full`}
    >
      {/* KHỐI TRÊN: NAVIGATION & SOAR STATUS */}
      <div className="space-y-4 shrink-0">
        <div>
          <div className="h-7 mb-2 flex items-center justify-between">
            <div
              className={`text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 whitespace-nowrap overflow-hidden transition-all duration-300 ${
                isCollapsed ? "w-0 opacity-0 px-0" : "flex-1 opacity-100 px-2.5"
              }`}
            >
              Phân Hệ Điều Hành
            </div>

            <button
              type="button"
              onClick={() => setIsCollapsed((prev) => !prev)}
              title={isCollapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
              aria-label={isCollapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
              className={`h-7 rounded-lg flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-cyan-600 dark:hover:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-all duration-300 cursor-pointer shrink-0 ${
                isCollapsed ? "w-10" : "w-7"
              }`}
            >
              {isCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
            </button>
          </div>

          <nav className="space-y-1">
            <NavLink to="/" end className={navItemClass}>
              <span className="w-5 h-5 flex items-center justify-center shrink-0">
                <LayoutDashboard size={15} />
              </span>
              <span className={labelClass}>Tổng quan SOC</span>
              {isCollapsed && <span className={tooltipClass}>Tổng quan SOC</span>}
            </NavLink>

            <NavLink to="/alerts" className={navItemClass}>
              <span className="relative w-5 h-5 flex items-center justify-center shrink-0">
                <ShieldAlert size={15} />
                {isCollapsed && newCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-3.75 h-3.75 px-1 rounded-full bg-red-500 text-white text-[9px] font-extrabold flex items-center justify-center leading-none shadow-sm">
                    {newCount > 99 ? "99+" : newCount}
                  </span>
                )}
              </span>
              <span className={labelClass}>Cảnh báo</span>
              <span
                className={`rounded text-[10px] font-extrabold border font-mono whitespace-nowrap overflow-hidden transition-all duration-300 shrink-0 ${
                  isCollapsed
                    ? "w-0 opacity-0 px-0 py-0 border-0"
                    : "px-1.5 py-0.5 opacity-100"
                } ${
                  newCount > 0
                    ? "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/20 animate-pulse"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-300 dark:border-slate-700"
                }`}
              >
                {newCount} Mới
              </span>
              {isCollapsed && (
                <span className={tooltipClass}>
                  Cảnh báo{newCount > 0 ? ` (${newCount} Mới)` : ""}
                </span>
              )}
            </NavLink>

            <NavLink to="/reports" className={navItemClass}>
              <span className="w-5 h-5 flex items-center justify-center shrink-0">
                <FileText size={15} />
              </span>
              <span className={labelClass}>Báo cáo sự cố</span>
              {isCollapsed && <span className={tooltipClass}>Báo cáo sự cố</span>}
            </NavLink>

            <NavLink to="/logs" className={navItemClass}>
              <span className="w-5 h-5 flex items-center justify-center shrink-0">
                <ScrollText size={15} />
              </span>
              <span className={labelClass}>Nhật ký n8n Logs</span>
              {isCollapsed && <span className={tooltipClass}>Nhật ký n8n Logs</span>}
            </NavLink>

            <NavLink to="/studio" className={navItemClass}>
              <span className="w-5 h-5 flex items-center justify-center shrink-0">
                <Workflow size={15} />
              </span>
              <span className={labelClass}>n8n Workflows</span>
              <span
                className={`rounded text-[9px] font-extrabold bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 font-mono whitespace-nowrap overflow-hidden transition-all duration-300 shrink-0 ${
                  isCollapsed
                    ? "w-0 opacity-0 px-0 py-0 border-0"
                    : "px-1.5 py-0.5 opacity-100"
                }`}
              >
                Canvas
              </span>
              {isCollapsed && (
                <span className={tooltipClass}>n8n Workflows (Canvas)</span>
              )}
            </NavLink>

            {/* Menu Quản lý tài khoản chỉ hiển thị cho Admin */}
            {isAdmin && (
              <NavLink to="/users" className={navItemClass}>
                <span className="w-5 h-5 flex items-center justify-center shrink-0">
                  <Users size={15} />
                </span>
                <span className={labelClass}>Quản lý Tài khoản</span>
                {isCollapsed && <span className={tooltipClass}>Quản lý Tài khoản</span>}
              </NavLink>
            )}
          </nav>
        </div>
      </div>

      {/* VỊ TRÍ: AREA TAKE NOTE KÉO DÀI DƯỚI SOAR ENGINE TỚI TRÊN GẠCH SECURE MOCK SOAR */}
      <div className="flex-1 my-3 flex flex-col min-h-0">
        <SidebarNotes
          isCollapsed={isCollapsed}
          onExpandSidebar={() => setIsCollapsed(false)}
        />
      </div>
    </aside>
  );
}
