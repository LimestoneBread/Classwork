"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarCheck,
  CalendarClock,
  CalendarRange,
  CreditCard,
  Dumbbell,
  RefreshCw,
  ScanLine,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { NAV_GROUPS } from "@/config/nav";
import { formatCurrency } from "@/lib/format";
import { getErrorMessage } from "@/lib/http";
import { dashboardService } from "@/services/dashboard-service";
import type { DashboardStats } from "@/types/domain";

interface StatCard {
  key: keyof DashboardStats;
  label: string;
  hint: string;
  icon: LucideIcon;
  tone: string;
  format?: (value: number) => string;
}

const STAT_CARDS: StatCard[] = [
  { key: "memberCount", label: "会员总数", hint: "已登记会员档案", icon: Users, tone: "bg-sky-50 text-sky-600" },
  {
    key: "activeCardCount",
    label: "有效会员卡",
    hint: "当前处于有效状态的会员卡",
    icon: CreditCard,
    tone: "bg-emerald-50 text-emerald-600",
  },
  { key: "courseCount", label: "课程数量", hint: "课程模板总数", icon: CalendarRange, tone: "bg-violet-50 text-violet-600" },
  { key: "scheduleCount", label: "排期数量", hint: "已安排的课程场次", icon: CalendarClock, tone: "bg-amber-50 text-amber-600" },
  {
    key: "activeBookingCount",
    label: "待上课预约",
    hint: "状态为「已预约」的记录",
    icon: CalendarCheck,
    tone: "bg-teal-50 text-teal-600",
  },
  { key: "todayCheckinCount", label: "今日签到", hint: "今日入场签到人次", icon: ScanLine, tone: "bg-rose-50 text-rose-600" },
  {
    key: "totalRevenue",
    label: "累计营收",
    hint: "全部支付记录金额合计",
    icon: Wallet,
    tone: "bg-emerald-50 text-emerald-600",
    format: (value) => formatCurrency(value),
  },
  { key: "coachCount", label: "教练人数", hint: "在职与离职教练合计", icon: Dumbbell, tone: "bg-slate-100 text-slate-600" },
];

export function DashboardView() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError(null);
    try {
      setStats(await dashboardService.stats());
    } catch (err) {
      setError(getErrorMessage(err, "加载统计数据失败"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="仪表盘"
        description="汇总会员、会员卡、课程排期、预约、签到与营收等核心经营数据，全部来自后端实时统计接口。"
        actions={
          <Button variant="outline" onClick={() => void load()} loading={loading}>
            <RefreshCw className="size-4" aria-hidden="true" />
            刷新数据
          </Button>
        }
      />

      {error && (
        <Alert className="mb-5">
          {error}
          <button type="button" onClick={() => void load()} className="ml-2 font-medium underline">
            重试
          </button>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STAT_CARDS.map((card) => {
          const Icon = card.icon;
          const value = stats ? stats[card.key] : null;
          return (
            <Card key={card.key} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-500">{card.label}</p>
                  <p className="mt-2 truncate text-2xl font-semibold tracking-tight text-slate-900">
                    {loading && value === null ? "—" : value === null ? "—" : card.format ? card.format(value) : value}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-400">{card.hint}</p>
                </div>
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="mt-6">
        <CardHeader title="业务模块" description="点击卡片直接进入对应管理页面" />
        <div className="grid gap-4 px-5 pb-5 pt-4 sm:grid-cols-2 xl:grid-cols-3">
          {NAV_GROUPS.filter((group) => group.title !== "总览").flatMap((group) =>
            group.items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-600/5"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-colors group-hover:bg-emerald-50 group-hover:text-emerald-600">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                      <ArrowUpRight className="size-4 text-slate-300 transition-colors group-hover:text-emerald-600" aria-hidden="true" />
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-slate-500">{item.description}</span>
                  </span>
                </Link>
              );
            }),
          )}
        </div>
      </Card>
    </div>
  );
}
