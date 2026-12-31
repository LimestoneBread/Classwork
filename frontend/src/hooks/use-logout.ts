"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth-service";
import { useAuthStore } from "@/stores/auth-store";

/** 统一退出登录逻辑：通知后端（真实环境）→ 清空本地会话 → 回到登录页 */
export function useLogout() {
  const router = useRouter();

  return useCallback(async () => {
    await authService.logout();
    useAuthStore.getState().logout();
    router.replace("/login");
  }, [router]);
}
