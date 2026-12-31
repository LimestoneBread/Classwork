"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
} from "lucide-react";
import { resolveNav } from "@/config/nav";
import { useLogout } from "@/hooks/use-logout";
import { cn } from "@/lib/cn";
import { ROLE_LABEL } from "@/lib/constants";
import { env } from "@/lib/env";
import { systemService } from "@/services/system-service";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import type { HealthStatus } from "@/types/domain";
import { Avatar } from "@/components/ui/avatar";

export function Topbar() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);
  const handleLogout = useLogout();
  const current = resolveNav(pathname);

  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [checking, setChecking] = useState(false);

  // 挂载时静默检测一次后端状态（状态更新只发生在异步回调中）
  useEffect(() => {
    let cancelled = false;
    systemService
      .health()
      .then((result) => {
        if (!cancelled) setHealth(result);
      })
      .catch(() => {
        if (!cancelled) {
          setHealth({
            status: "DOWN",
            service: "gym-member-api",
            timestamp: new Date().toISOString(),
            message: "后端服务不可用",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 手动点击状态徽标时重新检测
  const handleRecheck = async () => {
    setChecking(true);
    try {
      const result = await systemService.health();
      setHealth(result);
    } catch {
      setHealth({
        status: "DOWN",
        service: "gym-member-api",
        timestamp: new Date().toISOString(),
        message: "后端服务不可用",
      });
    } finally {
      setChecking(false);
    }
  };

  const healthMeta =
    health?.status === "UP"
      ? { label: "后端已连接", dot: "bg-emerald-500", pill: "bg-emerald-50 text-emerald-700 ring-emerald-600/15" }
      : health?.status === "DOWN"
        ? { label: "后端未连接", dot: "bg-rose-500", pill: "bg-rose-50 text-rose-700 ring-rose-600/15" }
        : { label: "Mock 数据模式", dot: "bg-amber-500", pill: "bg-amber-50 text-amber-700 ring-amber-600/15" };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-slate-200/80 bg-white/85 px-3 backdrop-blur-md sm:px-4 lg:px-6">
      {/* 移动端：打开抽屉导航 */}
      <button
        type="button"
        onClick={() => setMobileNavOpen(true)}
        aria-label="打开导航菜单"
        className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 lg:hidden"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      {/* 桌面端：折叠 / 展开侧边栏 */}
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label={collapsed ? "展开侧边栏" : "收起侧边栏"}
        title={collapsed ? "展开侧边栏" : "收起侧边栏"}
        className="hidden rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 lg:inline-flex"
      >
        {collapsed ? (
          <PanelLeftOpen className="size-5" aria-hidden="true" />
        ) : (
          <PanelLeftClose className="size-5" aria-hidden="true" />
        )}
      </button>

      {/* 面包屑：由路由表自动推导 */}
      <div className="ml-1 flex min-w-0 items-center gap-1.5 text-sm">
        {current && (
          <>
            <span className="hidden text-slate-400 md:inline">{current.group.title}</span>
            <ChevronRight className="hidden size-3.5 text-slate-300 md:inline" aria-hidden="true" />
            <span className="truncate font-medium text-slate-800">{current.item.label}</span>
          </>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
        {/* 后端连接状态：点击可重新检测 */}
        <button
          type="button"
          onClick={() => void handleRecheck()}
          title={health?.message ?? `接口地址：${env.apiBaseUrl}（点击重新检测）`}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium ring-1 ring-inset transition-opacity hover:opacity-80",
            healthMeta.pill,
          )}
        >
          <span
            aria-hidden="true"
            className={cn("size-1.5 rounded-full", healthMeta.dot, checking && "animate-pulse")}
          />
          <span className="hidden sm:inline">{checking ? "检测中…" : healthMeta.label}</span>
          <RefreshCw
            aria-hidden="true"
            className={cn("hidden size-3 sm:inline", checking && "animate-spin")}
          />
        </button>

        <span className="hidden h-6 w-px bg-slate-200 sm:block" aria-hidden="true" />

        <div className="flex items-center gap-2">
          <Avatar name={user?.nickname ?? "访客"} size="sm" />
          <div className="hidden leading-tight md:block">
            <p className="text-sm font-medium text-slate-800">{user?.nickname ?? "未登录"}</p>
            <p className="text-[11px] text-slate-400">{user ? ROLE_LABEL[user.role] : "—"}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="退出登录"
          aria-label="退出登录"
          className="hidden rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 sm:inline-flex"
        >
          <LogOut className="size-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
