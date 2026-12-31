"use client";

import { create } from "zustand";

interface UiState {
  /** 桌面端侧边栏是否收起为图标模式 */
  sidebarCollapsed: boolean;
  /** 移动端抽屉导航是否打开 */
  mobileNavOpen: boolean;
  toggleSidebar: () => void;
  setMobileNavOpen: (open: boolean) => void;
}

/** 全局 UI 状态：侧边栏折叠、移动端导航抽屉 */
export const useUiStore = create<UiState>()((set) => ({
  sidebarCollapsed: false,
  mobileNavOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
}));
