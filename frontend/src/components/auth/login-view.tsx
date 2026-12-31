"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  CreditCard,
  Dumbbell,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { env } from "@/lib/env";
import { getErrorMessage } from "@/lib/http";
import { authService } from "@/services/auth-service";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { inputClass, labelClass } from "@/components/ui/form";

const FEATURES = [
  { icon: Users, title: "会员档案", desc: "入会、到期、冻结状态一屏掌握" },
  { icon: CreditCard, title: "会员卡与套餐", desc: "月卡 / 季卡 / 年卡 / 次卡灵活配置" },
  { icon: CalendarCheck, title: "课程预约与签到", desc: "团课名额、核销与签到流水全程留痕" },
];

const TECH_STACK = ["Next.js 16", "React 19", "TypeScript", "Zustand", "Tailwind CSS 4"];

const DEMO_ACCOUNTS = [
  { username: "admin", label: "管理员", hint: "admin / 123456" },
  { username: "staff", label: "前台运营", hint: "staff / 123456" },
];

export function LoginView() {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const hydrated = useAuthStore((state) => state.hydrated);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 已登录用户访问登录页 → 直接进入工作台
  useEffect(() => {
    if (hydrated && token) router.replace("/dashboard");
  }, [hydrated, token, router]);

  const fillDemo = (account: string) => {
    setUsername(account);
    setPassword("123456");
    setError(null);
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const account = username.trim();

    if (!account || !password) {
      setError("请输入账号和密码");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const result = await authService.login({ username: account, password });
      useAuthStore.getState().setSession(result.token, result.user);
      router.replace("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err, "登录失败，请稍后重试"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_1fr]">
      {/* 左侧品牌区（大屏显示） */}
      <aside className="relative hidden overflow-hidden bg-slate-950 text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 size-[420px] rounded-full bg-emerald-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -right-16 size-[460px] rounded-full bg-lime-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />

        {/* 品牌 */}
        <div className="relative flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-lime-400 text-slate-950 shadow-lg shadow-emerald-500/25">
            <Dumbbell className="size-5" strokeWidth={2.4} aria-hidden="true" />
          </span>
          <div>
            <p className="text-base font-semibold tracking-wide">GymPro</p>
            <p className="text-xs text-slate-400">健身房会员管理系统</p>
          </div>
        </div>

        {/* 主文案 */}
        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-emerald-300">
            <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            会员运营 · 课程预约 · 签到核销
          </span>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.2] tracking-tight xl:text-5xl">
            让每一次训练，
            <br />
            都有迹可循。
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-slate-400">
            面向健身房前台与运营团队的一体化工作台：从入会办卡、团课预约到入场签到，会员全生命周期数据清晰可查。
          </p>

          <ul className="mt-10 space-y-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <li key={feature.title} className="flex items-start gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-emerald-300 ring-1 ring-inset ring-white/10">
                    <Icon className="size-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-white">{feature.title}</p>
                    <p className="mt-0.5 text-sm text-slate-400">{feature.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* 技术栈 */}
        <div className="relative flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
          {TECH_STACK.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-medium text-slate-300"
            >
              {tech}
            </span>
          ))}
        </div>
      </aside>

      {/* 右侧登录表单 */}
      <main className="flex flex-col justify-center bg-white px-6 py-10 sm:px-10 lg:px-14 xl:px-20">
        <div className="animate-fade-up mx-auto w-full max-w-[400px]">
          {/* 移动端品牌 */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex size-10 items-center justify-center rounded-xl bg-slate-950 text-emerald-400">
              <Dumbbell className="size-5" strokeWidth={2.4} aria-hidden="true" />
            </span>
            <div>
              <p className="text-base font-semibold tracking-wide text-slate-900">GymPro</p>
              <p className="text-xs text-slate-500">健身房会员管理系统</p>
            </div>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            欢迎回来
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            登录工作台，管理会员、会员卡与课程预约。
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <div>
              <label htmlFor="username" className={labelClass}>
                账号
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="username"
                  name="username"
                  autoComplete="username"
                  placeholder="请输入账号"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className={cn(inputClass, "pl-10")}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>
                密码
              </label>
              <div className="relative">
                <LockKeyhole
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="请输入密码"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={cn(inputClass, "pl-10 pr-11")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "隐藏密码" : "显示密码"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              loading={submitting}
              className="h-11 w-full rounded-xl text-[15px]"
            >
              {submitting ? "登录中…" : "登录工作台"}
              {!submitting && <ArrowRight className="size-4" aria-hidden="true" />}
            </Button>
          </form>

          {env.useMock && (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4">
              <p className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <ShieldCheck className="size-3.5 text-emerald-600" aria-hidden="true" />
                当前为 Mock 演示模式（后端未启动也可体验），点击填充演示账号：
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {DEMO_ACCOUNTS.map((account) => (
                  <button
                    key={account.username}
                    type="button"
                    onClick={() => fillDemo(account.username)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:border-emerald-300 hover:text-emerald-700"
                  >
                    {account.label}
                    <span className="font-mono text-[11px] text-slate-400">{account.hint}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-8 text-center text-xs text-slate-400">
            © 2026 GymPro · 健身房会员管理系统 · 前端基础框架 v0.1.0
          </p>
        </div>
      </main>
    </div>
  );
}
