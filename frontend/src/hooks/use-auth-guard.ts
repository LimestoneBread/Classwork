"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";

/**
 * 路由守卫：等待本地会话恢复完成后，无 token 自动跳转登录页。
 * 返回 ready=true 时页面才应渲染受保护内容，避免刷新瞬间闪烁/误跳。
 */
export function useAuthGuard() {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const hydrated = useAuthStore((state) => state.hydrated);
  const setHydrated = useAuthStore((state) => state.setHydrated);

  // 1. persist 中间件恢复本地登录态（localStorage 同步恢复，但需标记 hydrated）
  useEffect(() => {
    if (hydrated) return;
    if (useAuthStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    return useAuthStore.persist.onFinishHydration(() => setHydrated(true));
  }, [hydrated, setHydrated]);

  // 2. 未登录（或登录态失效）→ 回到登录页
  useEffect(() => {
    if (hydrated && !token) {
      router.replace("/login");
    }
  }, [hydrated, token, router]);

  return { token, hydrated, ready: hydrated && Boolean(token) };
}
