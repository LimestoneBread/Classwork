import { env } from "@/lib/env";
import { ApiError, http } from "@/lib/http";
import { delay } from "@/mocks/utils";
import type { LoginPayload, LoginResult, SysUser } from "@/types/domain";

/** Mock 演示账号：仅 NEXT_PUBLIC_USE_MOCK=true 时生效 */
const MOCK_ACCOUNTS: { password: string; token: string; user: SysUser }[] = [
  {
    password: "123456",
    token: "mock-token-admin",
    user: { id: 1, username: "admin", nickname: "系统管理员", role: "ADMIN" },
  },
  {
    password: "123456",
    token: "mock-token-staff",
    user: { id: 2, username: "staff", nickname: "前台小周", role: "STAFF" },
  },
];

export const authService = {
  /** 登录：真实环境 POST /api/auth/login；Mock 环境校验演示账号 */
  async login(payload: LoginPayload): Promise<LoginResult> {
    if (env.useMock) {
      await delay(450);
      const account = MOCK_ACCOUNTS.find((item) => item.user.username === payload.username.trim());
      if (!account || account.password !== payload.password) {
        throw new ApiError("账号或密码错误（演示账号：admin / 123456）", 401, 401);
      }
      return { token: account.token, expiresIn: 7200, user: account.user };
    }

    return http.post<LoginResult>("/auth/login", payload, { auth: false });
  },

  /** 退出登录：真实环境通知后端使 token 失效（失败不影响前端清理本地会话） */
  async logout(): Promise<void> {
    if (env.useMock) return;
    try {
      await http.post<void>("/auth/logout");
    } catch {
      // 忽略退出接口异常，本地会话仍会被清除
    }
  },
};
