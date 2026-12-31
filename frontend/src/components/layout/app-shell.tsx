"use client";

import type { ReactNode } from "react";
import { Dumbbell } from "lucide-react";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { cn } from "@/lib/cn";
import { useUiStore } from "@/stores/ui-store";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

function FullScreenLoader({ text }: { text: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f4f6f5]">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-950 text-emerald-400 shadow-lg shadow-slate-950/15">
        <Dumbbell className="size-6" strokeWidth={2.4} aria-hidden="true" />
      </span>
      <p className="text-sm text-slate-500">{text}</p>
    </div>
  );
}

/**
 * 后台外壳：侧边栏 + 顶栏 + 内容区。
 * 同时承担登录守卫：未登录自动跳转 /login，会话恢复中显示加载占位。
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { hydrated, token } = useAuthGuard();
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const mobileNavOpen = useUiStore((state) => state.mobileNavOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  if (!hydrated) {
    return <FullScreenLoader text="正在恢复登录状态…" />;
  }

  if (!token) {
    return <FullScreenLoader text="正在前往登录页…" />;
  }

  return (
    <div className="min-h-screen bg-[#f4f6f5]">
      <Sidebar />

      {/* 移动端抽屉遮罩 */}
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="关闭导航菜单"
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-30 cursor-default bg-slate-950/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <div
        className={cn(
          "flex min-h-screen flex-col transition-[padding] duration-200 ease-out",
          collapsed ? "lg:pl-[78px]" : "lg:pl-[260px]",
        )}
      >
        <Topbar />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>
        <footer className="px-4 pb-6 text-center text-xs text-slate-400 sm:px-6 lg:px-8">
          GymPro 健身房会员管理系统 · 前端基础框架 v0.1.0 · Next.js 16 · React 19 · Zustand · Tailwind CSS 4
        </footer>
      </div>
    </div>
  );
}
