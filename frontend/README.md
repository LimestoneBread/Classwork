# GymPro 健身房会员管理系统 · 前端

基于 **Next.js 16（App Router）+ React 19 + TypeScript + Tailwind CSS 4 + Zustand** 的后台管理端**基础框架**。
后端为 Spring Boot（`http://localhost:8080/api`），后端未就绪时前端默认以 Mock 模式独立运行。

## 快速开始

环境要求：Node.js ≥ 20.9、npm ≥ 10。

```bash
npm install
npm run dev        # http://localhost:3000
```

打开 <http://localhost:3000> 会跳转到 `/login`，Mock 模式下可点击演示账号填充后登录：

| 账号  | 密码   | 角色       |
| ----- | ------ | ---------- |
| admin | 123456 | 系统管理员 |
| staff | 123456 | 前台运营   |

### 常用脚本

| 命令                | 说明                              |
| ------------------- | --------------------------------- |
| `npm run dev`       | 启动开发服务器                    |
| `npm run build`     | 生产构建                          |
| `npm run start`     | 启动生产服务（需先 build）        |
| `npm run lint`      | ESLint 检查（含 React Hooks 规则）|
| `npm run typecheck` | TypeScript 类型检查（`tsc --noEmit`） |

## 环境变量

复制 `.env.example` 为 `.env.local`（已被 `.gitignore` 忽略）后按需修改：

| 变量                        | 默认值                          | 说明                                             |
| --------------------------- | ------------------------------- | ------------------------------------------------ |
| `NEXT_PUBLIC_API_BASE_URL`  | `http://localhost:8080/api`     | Spring Boot 后端地址（含 `/api` 前缀）           |
| `NEXT_PUBLIC_USE_MOCK`      | `true`                          | `true` 走前端 Mock；`false` 走真实 HTTP 接口     |
| `NEXT_PUBLIC_API_TIMEOUT`   | `10000`                         | 请求超时（毫秒）                                 |
| `NEXT_PUBLIC_APP_NAME`      | `GymPro 健身房会员管理系统`     | 系统名称                                         |

**联调切换**：把 `.env.local` 中 `NEXT_PUBLIC_USE_MOCK` 改为 `false` 并重启开发服务器，页面代码无需改动。

## 目录结构

```text
frontend/
├─ src/
│  ├─ app/                          # App Router 路由
│  │  ├─ layout.tsx                 # 根布局（全局元信息、字体栈）
│  │  ├─ page.tsx                   # / → 重定向到 /dashboard
│  │  ├─ not-found.tsx              # 404
│  │  ├─ (auth)/login/page.tsx      # 登录页（无侧边栏布局）
│  │  └─ (dashboard)/               # 后台布局：AppShell（侧边栏 + 顶栏 + 登录守卫）
│  │     ├─ layout.tsx
│  │     ├─ dashboard/page.tsx      # 仪表盘：框架状态总览
│  │     ├─ members/page.tsx        # 会员管理（路由占位）
│  │     ├─ plans/page.tsx          # 会员卡类型（占位）
│  │     ├─ cards/page.tsx          # 会员卡（占位）
│  │     ├─ coaches/page.tsx        # 教练管理（占位）
│  │     ├─ courses/page.tsx        # 课程管理（占位）
│  │     ├─ bookings/page.tsx       # 课程预约（占位）
│  │     └─ checkins/page.tsx       # 签到记录（占位）
│  ├─ components/
│  │  ├─ layout/                    # AppShell / Sidebar / Topbar
│  │  ├─ auth/login-view.tsx        # 登录页视图
│  │  ├─ modules/module-stub.tsx    # 模块占位视图
│  │  └─ ui/                        # 基础组件：Button / Card / Badge / Avatar / Modal / PageHeader / 表单样式
│  ├─ config/nav.ts                 # 侧边栏导航与路由表（单一数据源，面包屑自动推导）
│  ├─ hooks/                        # useAuthGuard（登录守卫）、useLogout
│  ├─ lib/                          # env / http 客户端 / 格式化 / 通用常量
│  ├─ mocks/utils.ts                # Mock 工具（模拟延迟）
│  ├─ services/                     # auth-service（登录）、system-service（健康检查）
│  ├─ stores/                       # Zustand：auth-store（登录态持久化）、ui-store（侧边栏/抽屉）
│  └─ types/                        # 统一响应体、分页结构、登录相关类型
├─ .env.example
├─ next.config.ts
└─ package.json
```

## 架构约定

```text
页面（app/**/page.tsx） → 视图组件（components/**）→ 服务层（services/*-service.ts）
                                                        ├─ NEXT_PUBLIC_USE_MOCK=true  → src/mocks/*（模拟数据 + 延迟）
                                                        └─ NEXT_PUBLIC_USE_MOCK=false → lib/http.ts → Spring Boot /api
```

- **路由**：文件系统路由（App Router）。新增页面两步走：① `src/config/nav.ts` 登记导航；② `src/app/(dashboard)/<path>/page.tsx` 创建页面。
- **状态管理（Zustand）**：
  - `useAuthStore`：`token` / `user`，`persist` 持久化到 `localStorage`（key `gym-auth`），刷新页面自动恢复；
  - `useUiStore`：侧边栏折叠、移动端导航抽屉。
- **登录守卫**：`AppShell` 调用 `useAuthGuard()`，等待会话恢复完成后无 token 自动跳转 `/login`；`http.ts` 收到 401 时清空会话。
- **HTTP 客户端**（`src/lib/http.ts`）：拼接 `NEXT_PUBLIC_API_BASE_URL`、注入 `Authorization: Bearer <token>`、超时与取消、解包 `{ code, message, data }`、归一化 `ApiError`。
- **后端响应体约定**：成功 `{ code: 0, message: "ok", data: ... }`；失败 `{ code: 非0, message: "错误描述", data: null }`；分页 `data` 为 `{ list, total, page, size }`。
- **样式**：Tailwind CSS 4（`@import "tailwindcss"` + `@theme` 字体变量），无第三方 UI 库；图标用 `lucide-react`。

## 如何接入一个新模块（以「会员卡类型 plans」为例）

1. 在 `src/services/plan-service.ts` 封装接口调用（参照 `auth-service.ts` 的 Mock 分支与 `http` 用法）；
2. 在 `src/components/plans/` 编写视图组件（表格、筛选、分页、弹窗表单，可复用 `components/ui/*`）；
3. 把 `src/app/(dashboard)/plans/page.tsx` 中的 `<ModuleStub ... />` 替换为新视图；
4. 需要新增实体类型时，在 `src/types/domain.ts` 中追加；
5. 把 `NEXT_PUBLIC_USE_MOCK` 设为 `false` 联调真实接口。

## 常见问题

- **端口冲突**：`npm run dev -- -p 3001`，同时后端 CORS 需放行对应来源。
- **登录后刷新又回到登录页**：确认浏览器未禁用 `localStorage`；`useAuthGuard` 依赖 `gym-auth` 缓存恢复会话。
- **联调报「无法连接后端服务」**：检查后端是否启动、`NEXT_PUBLIC_API_BASE_URL` 是否包含 `/api`、后端是否放行 `http://localhost:3000` 的 CORS。
