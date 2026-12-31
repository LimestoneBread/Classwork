import {
  CalendarCheck,
  CalendarClock,
  CalendarRange,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  ScanLine,
  Tags,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type ModuleKey =
  | "dashboard"
  | "members"
  | "plans"
  | "cards"
  | "payments"
  | "coaches"
  | "courses"
  | "schedules"
  | "bookings"
  | "checkins";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

/**
 * 侧边栏导航 = 路由表单一数据源。
 * 新增页面时：① 在此登记 ② 在 src/app/(dashboard)/ 下创建对应 page.tsx
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    title: "总览",
    items: [
      {
        href: "/dashboard",
        label: "仪表盘",
        icon: LayoutDashboard,
        description: "经营数据概览与系统状态",
      },
    ],
  },
  {
    title: "会员运营",
    items: [
      {
        href: "/members",
        label: "会员管理",
        icon: Users,
        description: "会员档案与状态管理",
      },
      {
        href: "/plans",
        label: "会员卡类型",
        icon: Tags,
        description: "月卡 / 季卡 / 年卡 / 次卡等套餐定义",
      },
      {
        href: "/cards",
        label: "会员卡",
        icon: CreditCard,
        description: "开卡、续期与卡状态管理",
      },
      {
        href: "/payments",
        label: "支付记录",
        icon: Wallet,
        description: "会员办卡与续费的支付流水",
      },
    ],
  },
  {
    title: "课程教学",
    items: [
      {
        href: "/coaches",
        label: "教练管理",
        icon: Dumbbell,
        description: "教练档案、课时费与在职状态",
      },
      {
        href: "/courses",
        label: "课程管理",
        icon: CalendarRange,
        description: "课程模板、类型、时长与价格",
      },
      {
        href: "/schedules",
        label: "排期管理",
        icon: CalendarClock,
        description: "课程排期、授课教练、场地与容量",
      },
      {
        href: "/bookings",
        label: "课程预约",
        icon: CalendarCheck,
        description: "会员约课、到课与取消记录",
      },
    ],
  },
  {
    title: "场馆运营",
    items: [
      {
        href: "/checkins",
        label: "签到记录",
        icon: ScanLine,
        description: "入场签到与签退流水",
      },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

export function isNavActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function resolveNav(pathname: string): { item: NavItem; group: NavGroup } | null {
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (isNavActive(pathname, item.href)) return { item, group };
    }
  }
  return null;
}
