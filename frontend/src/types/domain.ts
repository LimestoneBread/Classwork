/**
 * 领域类型：基础框架阶段只保留登录态与系统状态相关类型。
 * 各业务模块（会员、会员卡、课程等）的实体与 DTO 由其负责人在本文件按模块追加。
 */

export type UserRole = "ADMIN" | "STAFF" | "COACH";

export interface SysUser {
  id: number;
  username: string;
  nickname: string;
  role: UserRole;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResult {
  token: string;
  /** 有效期（秒） */
  expiresIn: number;
  user: SysUser;
}

export interface HealthStatus {
  /** UP=后端可用；DOWN=后端不可用；MOCK=前端 Mock 模式 */
  status: "UP" | "DOWN" | "MOCK";
  service: string;
  timestamp: string;
  message?: string;
}
