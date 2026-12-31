import { env } from "@/lib/env";
import { ApiError, http } from "@/lib/http";
import { delay } from "@/mocks/utils";
import type { HealthStatus } from "@/types/domain";

export const systemService = {
  /** 后端健康检查：GET /health；Mock 模式直接返回 MOCK 状态，异常转为 DOWN 供界面展示 */
  async health(signal?: AbortSignal): Promise<HealthStatus> {
    if (env.useMock) {
      await delay(200);
      return {
        status: "MOCK",
        service: "gym-member-api",
        timestamp: new Date().toISOString(),
        message: "当前为前端 Mock 模式，未请求后端",
      };
    }

    try {
      return await http.get<HealthStatus>("/health", { auth: false, signal });
    } catch (error) {
      return {
        status: "DOWN",
        service: "gym-member-api",
        timestamp: new Date().toISOString(),
        message: error instanceof ApiError ? error.message : "后端服务不可用",
      };
    }
  },
};
