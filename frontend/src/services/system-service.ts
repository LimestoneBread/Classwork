import { http } from "@/lib/http";
import type { HealthStatus } from "@/types/domain";

export const systemService = {
  /** 后端健康检查：GET /api/health，异常由调用方转为 DOWN 状态展示 */
  health(signal?: AbortSignal): Promise<HealthStatus> {
    return http.get<HealthStatus>("/health", { auth: false, signal });
  },
};
