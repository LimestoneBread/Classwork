import { http } from "@/lib/http";
import type { LoginPayload, LoginResult, SysUser } from "@/types/domain";

export const authService = {
  /** 登录：POST /api/auth/login */
  login(payload: LoginPayload): Promise<LoginResult> {
    return http.post<LoginResult>("/auth/login", payload, { auth: false });
  },

  /** 退出登录：通知后端释放会话（JWT 无状态，失败不影响本地清理） */
  async logout(): Promise<void> {
    try {
      await http.post<void>("/auth/logout");
    } catch {
      // 忽略退出接口异常，本地会话仍会被清除
    }
  },

  /** 获取当前登录用户信息 */
  me(): Promise<SysUser> {
    return http.get<SysUser>("/auth/me");
  },
};
