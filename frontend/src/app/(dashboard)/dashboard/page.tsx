import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "仪表盘",
};

const CAPABILITIES = [
  "App Router 路由 + 后台布局（侧边栏 / 顶栏 / 面包屑）",
  "登录、退出与登录守卫（未登录自动跳转 /login）",
  "Zustand 全局状态（登录态持久化到 localStorage）",
  "HTTP 客户端：统一地址、鉴权头、超时与响应体解包",
  "Tailwind 样式体系与基础 UI 组件（按钮 / 卡片 / 弹窗等）",
];

const STEPS = [
  "在 src/services/ 新增 <模块>-service.ts，封装接口调用",
  "在 src/components/<模块>/ 编写视图组件",
  "把 src/app/(dashboard)/<模块>/page.tsx 替换为真实页面",
];

export default function DashboardPage() {
  return (
    <div className="animate-fade-up">
      <PageHeader
        title="仪表盘"
        description="前端基础框架已就绪：路由、布局、登录守卫、状态管理与请求封装都已配置完成，各业务模块可按约定陆续接入。"
        badge={<Badge tone="success" dot>框架就绪</Badge>}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader title="当前环境" description="由 .env.local 中的环境变量决定" />
          <dl className="mt-4 space-y-3 px-5 pb-5 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">运行模式</dt>
              <dd>
                <Badge tone={env.useMock ? "warning" : "success"}>
                  {env.useMock ? "Mock 数据模式" : "真实接口模式"}
                </Badge>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="shrink-0 text-slate-500">后端地址</dt>
              <dd className="truncate font-mono text-xs text-slate-700">{env.apiBaseUrl}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">请求超时</dt>
              <dd className="text-slate-700">{env.timeout} ms</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">系统名称</dt>
              <dd className="truncate text-slate-700">{env.appName}</dd>
            </div>
          </dl>
        </Card>

        <Card>
          <CardHeader title="框架已具备" description="后续模块直接复用，无需重复搭建" />
          <ul className="mt-4 space-y-3 px-5 pb-5 text-sm text-slate-700">
            {CAPABILITIES.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="如何开始一个模块" description="三步接入，其余页面照此办理" />
          <ol className="mt-4 space-y-3 px-5 pb-5 text-sm text-slate-700">
            {STEPS.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span
                  className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-[11px] font-semibold text-emerald-700"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}
