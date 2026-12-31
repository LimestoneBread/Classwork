"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dumbbell, LogOut } from "lucide-react";
import { NAV_GROUPS, isNavActive } from "@/config/nav";
import { useLogout } from "@/hooks/use-logout";
import { cn } from "@/lib/cn";
import { ROLE_LABEL } from "@/lib/constants";
import { env } from "@/lib/env";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { Avatar } from "@/components/ui/avatar";

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const mobileNavOpen = useUiStore((state) => state.mobileNavOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);
  const handleLogout = useLogout();

  return (
    <aside
      aria-label="主导航"
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col bg-slate-950 text-slate-300 transition-[width,transform] duration-200 ease-out",
        mobileNavOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        collapsed ? "lg:w-[78px]" : "lg:w-[260px]",
      )}
    >
      {/* 品牌区 */}
      <div className={cn("flex h-16 shrink-0 items-center gap-3 px-4", collapsed && "lg:justify-center lg:px-0")}>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-lime-400 text-slate-950 shadow-lg shadow-emerald-500/20">
          <Dumbbell className="size-5" strokeWidth={2.4} aria-hidden="true" />
        </span>
        <div className={cn("min-w-0", collapsed && "lg:hidden")}>
          <p className="text-[15px] font-semibold leading-tight tracking-wide text-white">GymPro</p>
          <p className="truncate text-[11px] text-slate-400">健身房会员管理系统</p>
        </div>
      </div>

      {/* 导航区 */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p
              className={cn(
                "mb-2 px-3 text-[11px] font-medium tracking-wider text-slate-500",
                collapsed && "lg:hidden",
              )}
            >
              {group.title}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isNavActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      title={item.label}
                      onClick={() => setMobileNavOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        collapsed && "lg:justify-center lg:px-0",
                        active
                          ? "bg-emerald-500/10 text-emerald-300"
                          : "text-slate-400 hover:bg-white/5 hover:text-slate-100",
                      )}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-emerald-400"
                        />
                      )}
                      <Icon className="size-[18px] shrink-0" aria-hidden="true" />
                      <span className={cn("truncate", collapsed && "lg:hidden")}>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* 环境 + 用户区 */}
      <div className="space-y-3 border-t border-white/5 p-3">
        <div
          className={cn(
            "rounded-xl bg-white/[0.04] px-3 py-2.5",
            collapsed && "lg:bg-transparent lg:px-0 lg:py-1",
          )}
        >
          <div className={cn("flex items-center gap-2.5", collapsed && "lg:justify-center")}>
            <span
              aria-hidden="true"
              className={cn(
                "size-2 shrink-0 rounded-full",
                env.useMock ? "bg-amber-400" : "bg-emerald-400",
              )}
            />
            <div className={cn("min-w-0", collapsed && "lg:hidden")}>
              <p className="truncate text-xs font-medium text-slate-200">
                {env.useMock ? "Mock 数据模式" : "真实接口模式"}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {env.useMock ? "后端就绪后切换环境变量即可联调" : env.apiBaseUrl}
              </p>
            </div>
          </div>
        </div>

        <div className={cn("flex items-center gap-2.5 px-1", collapsed && "lg:justify-center lg:px-0")}>
          <Avatar name={user?.nickname ?? "访客"} size="sm" className="ring-2 ring-white/10" />
          <div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
            <p className="truncate text-sm font-medium text-slate-100">{user?.nickname ?? "未登录"}</p>
            <p className="truncate text-[11px] text-slate-500">
              {user ? ROLE_LABEL[user.role] : "—"}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="退出登录"
            aria-label="退出登录"
            className={cn(
              "rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white",
              collapsed && "lg:hidden",
            )}
          >
            <LogOut className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
