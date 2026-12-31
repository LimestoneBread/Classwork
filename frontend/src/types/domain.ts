/** 登录与系统状态类型 */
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
  /** UP=后端可用；DOWN=后端不可用 */
  status: "UP" | "DOWN";
  service: string;
  timestamp: string;
  message?: string;
}

/* ------------------------------ 业务实体 ------------------------------ */

export type MemberStatus = "ACTIVE" | "FROZEN" | "CANCELLED";
export type PlanStatus = "ACTIVE" | "INACTIVE";
export type CoachStatus = "ACTIVE" | "INACTIVE";
export type CardStatus = "ACTIVE" | "EXPIRED" | "FROZEN" | "EXHAUSTED";
export type BookingStatus = "BOOKED" | "ATTENDED" | "CANCELLED" | "NO_SHOW";
export type PayMethod = "CASH" | "WECHAT" | "ALIPAY" | "CARD";

/** 会员 */
export interface Member {
  id: number;
  name: string;
  phone: string;
  gender: string | null;
  status: MemberStatus;
  createdAt: string;
}

export interface MemberPayload {
  name: string;
  phone: string;
  gender?: string;
  status?: MemberStatus;
}

/** 套餐 */
export interface Plan {
  id: number;
  planCode: string;
  name: string;
  price: number;
  validDays: number;
  status: PlanStatus;
}

export interface PlanPayload {
  planCode: string;
  name: string;
  price: number;
  validDays: number;
  status?: PlanStatus;
}

/** 教练 */
export interface Coach {
  id: number;
  name: string;
  phone: string | null;
  specialty: string | null;
  hourlyFee: number;
  status: CoachStatus;
}

export interface CoachPayload {
  name: string;
  phone?: string;
  specialty?: string;
  hourlyFee: number;
  status?: CoachStatus;
}

/** 课程 */
export interface Course {
  id: number;
  courseCode: string;
  name: string;
  type: string | null;
  duration: number;
  price: number;
}

export interface CoursePayload {
  courseCode: string;
  name: string;
  type?: string;
  duration: number;
  price: number;
}

/** 排期 */
export interface Schedule {
  id: number;
  courseId: number;
  courseName: string;
  courseType: string | null;
  coachId: number;
  coachName: string;
  startTime: string;
  endTime: string;
  venue: string | null;
  capacity: number;
  bookedCount: number;
}

export interface SchedulePayload {
  courseId: number;
  coachId: number;
  startTime: string;
  endTime: string;
  venue?: string;
  capacity: number;
}

/** 会员卡 */
export interface MemberCard {
  id: number;
  cardNo: string;
  memberId: number;
  memberName: string;
  planId: number;
  planName: string;
  status: CardStatus;
  remainingCount: number;
  startDate: string;
  expireDate: string;
}

export interface MemberCardCreatePayload {
  memberId: number;
  planId: number;
  cardNo?: string;
  remainingCount?: number;
  startDate?: string;
  expireDate?: string;
}

export interface MemberCardUpdatePayload {
  status?: CardStatus;
  remainingCount?: number;
  startDate?: string;
  expireDate?: string;
}

/** 预约 */
export interface Booking {
  id: number;
  memberId: number;
  memberName: string;
  memberPhone: string;
  scheduleId: number;
  courseName: string;
  coachName: string;
  startTime: string;
  endTime: string;
  venue: string | null;
  bookingTime: string;
  status: BookingStatus;
}

export interface BookingCreatePayload {
  memberId: number;
  scheduleId: number;
}

/** 支付 */
export interface Payment {
  id: number;
  memberId: number;
  memberName: string;
  cardId: number;
  cardNo: string;
  payMethod: PayMethod;
  amount: number;
  payTime: string;
}

export interface PaymentCreatePayload {
  memberId: number;
  cardId: number;
  payMethod: PayMethod;
  amount: number;
  payTime?: string;
}

/** 签到 */
export interface Checkin {
  id: number;
  memberId: number;
  memberName: string;
  cardId: number;
  cardNo: string;
  checkinTime: string;
  checkoutTime: string | null;
}

export interface CheckinCreatePayload {
  memberId: number;
  cardId: number;
}

/** 仪表盘统计 */
export interface DashboardStats {
  memberCount: number;
  cardCount: number;
  activeCardCount: number;
  coachCount: number;
  courseCount: number;
  scheduleCount: number;
  activeBookingCount: number;
  todayCheckinCount: number;
  totalRevenue: number;
}
