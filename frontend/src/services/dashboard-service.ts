import { http } from "@/lib/http";
import type { DashboardStats } from "@/types/domain";

export const dashboardService = {
  stats(): Promise<DashboardStats> {
    return http.get<DashboardStats>("/dashboard/stats");
  },
};
