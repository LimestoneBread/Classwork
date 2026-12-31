import type { UserRole } from "@/types/domain";

/** 徽标语义色，与后端枚举解耦：接口只传枚举值，展示文案与颜色由前端维护 */
export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

export interface StatusMeta {
  label: string;
  tone: Tone;
}

export const ROLE_LABEL: Record<UserRole, string> = {
  ADMIN: "系统管理员",
  STAFF: "前台运营",
  COACH: "教练",
};
