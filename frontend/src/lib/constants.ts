import type { BookingStatus, CardStatus, CoachStatus, MemberStatus, PayMethod, PlanStatus, UserRole } from "@/types/domain";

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

export const MEMBER_STATUS: Record<MemberStatus, StatusMeta> = {
  ACTIVE: { label: "正常", tone: "success" },
  FROZEN: { label: "冻结", tone: "warning" },
  CANCELLED: { label: "已注销", tone: "neutral" },
};

export const PLAN_STATUS: Record<PlanStatus, StatusMeta> = {
  ACTIVE: { label: "在售", tone: "success" },
  INACTIVE: { label: "停售", tone: "neutral" },
};

export const COACH_STATUS: Record<CoachStatus, StatusMeta> = {
  ACTIVE: { label: "在职", tone: "success" },
  INACTIVE: { label: "离职", tone: "neutral" },
};

export const CARD_STATUS: Record<CardStatus, StatusMeta> = {
  ACTIVE: { label: "有效", tone: "success" },
  EXPIRED: { label: "已过期", tone: "danger" },
  FROZEN: { label: "已冻结", tone: "warning" },
  EXHAUSTED: { label: "次数用尽", tone: "neutral" },
};

export const BOOKING_STATUS: Record<BookingStatus, StatusMeta> = {
  BOOKED: { label: "已预约", tone: "info" },
  ATTENDED: { label: "已到课", tone: "success" },
  CANCELLED: { label: "已取消", tone: "neutral" },
  NO_SHOW: { label: "未到", tone: "danger" },
};

export const PAY_METHOD: Record<PayMethod, StatusMeta> = {
  CASH: { label: "现金", tone: "neutral" },
  WECHAT: { label: "微信支付", tone: "success" },
  ALIPAY: { label: "支付宝", tone: "info" },
  CARD: { label: "银行卡", tone: "neutral" },
};

export const GENDER_OPTIONS = ["男", "女"];

export const COURSE_TYPES: { value: string; label: string }[] = [
  { value: "STRENGTH", label: "力量训练" },
  { value: "YOGA", label: "瑜伽" },
  { value: "SPINNING", label: "动感单车" },
  { value: "PILATES", label: "普拉提" },
  { value: "SWIMMING", label: "游泳" },
  { value: "OTHER", label: "其他" },
];

/** 安全读取状态元数据，未知值回退为原始值 + 中性色 */
export function statusMeta(map: Record<string, StatusMeta>, value: string | null | undefined): StatusMeta {
  if (!value) return { label: "—", tone: "neutral" };
  return map[value] ?? { label: value, tone: "neutral" };
}

export function courseTypeLabel(value: string | null | undefined): string {
  if (!value) return "—";
  return COURSE_TYPES.find((item) => item.value === value)?.label ?? value;
}
