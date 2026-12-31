"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { SysUser } from "@/types/domain";

interface AuthState {
  token: string | null;
  user: SysUser | null;
  /** persist 中间件是否已完成本地会话恢复（避免刷新页面时误跳登录页） */
  hydrated: boolean;
  setSession: (token: string, user: SysUser) => void;
  logout: () => void;
  setHydrated: (value: boolean) => void;
}

/**
 * 全局登录态（Zustand + persist）。
 * 对应原计划中的 Vuex store：集中管理 token / 当前用户，并持久化到 localStorage。
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      hydrated: false,
      setSession: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
      setHydrated: (value) => set({ hydrated: value }),
    }),
    {
      name: "gym-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
);
