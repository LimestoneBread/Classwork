# GymPro 健身房会员管理系统 · 前端

基于 **Next.js 16（App Router）+ React 19 + TypeScript + Tailwind CSS 4 + Zustand** 的后台管理端。
全部数据通过真实 HTTP 接口读写 Spring Boot 后端（`http://localhost:8080/api`），不存在 Mock 模式。

## 快速开始

环境要求：Node.js ≥ 20.9、npm ≥ 10；并先启动后端（见 [../backend/README.md](../backend/README.md)）。

```bash
npm install
npm run dev        # http://localhost:3000
```

打开 <http://localhost:3000> 会跳转到 `/login`，可点击演示账号填充后登录（账号由后端 `DataInitializer` 写入）：

| 账号  | 密码   | 角色       |
| ----- | ------ | ---------- |
| admin | 123456 | 系统管理员 |
| staff | 123456 | 前台运营   |

> 登录成功后后端返回 HS256 JWT，前端保存在 `localStorage`（key `gym-auth`），后续请求自动携带 `Authorization: Bearer <token>`。

### 常用脚本

| 命令                | 说明                                |
| ------------------- | ----------------------------------- |
| `npm run dev`       | 启动开发服务器                      |
| `npm run build`     | 生产构建（生成 15 条路由）          |
| `npm run start`     | 启动生产服务（需先 `build`）        |
| `npm run lint`      | ESLint 检查（含 React 19 Hooks 规则）|
| `npm run typecheck` | TypeScript 类型检查（`tsc --noEmit`）|

## 环境变量

复制 `.env.example` 为 `.env.local`（已被 `.gitignore` 忽略）后按需修改：

| 变量                        | 默认值                          | 说明                                   |
| --------------------------- | ------------------------------- | -------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL`  | `http://localhost:8080/api`     | Spring Boot 后端地址（含 `/api` 前缀） |
| `NEXT_PUBLIC_API_TIMEOUT`   | `10000`                         | 请求超时（毫秒）                       |
| `NEXT_PUBLIC_APP_NAME`      | `GymPro 健身房会员管理系统`     | 系统名称                               |

> 后端 CORS 已放行 `http://localhost:*` 与 `http://127.0.0.1:*`，改端口无需改后端。

## 页面与路由

| 路由           | 页面         | 功能                                                                 | 对应接口                                      |
| -------------- | ------------ | -------------------------------------------------------------------- | --------------------------------------------- |
| `/login`       | 登录         | 账号密码登录、演示账号一键填充                                       | `POST /api/auth/login`                        |
| `/dashboard`   | 经营总览     | 9 项统计指标卡片（会员/会员卡/教练/课程/排期/有效预约/今日签到/营收）| `GET /api/dashboard/stats`                    |
| `/members`     | 会员管理     | 搜索、新增、编辑、删除会员                                           | `/api/members`                                |
| `/plans`       | 套餐管理     | 会员套餐（月卡/季卡/年卡/次卡）维护                                  | `/api/plans`                                  |
| `/coaches`     | 教练管理     | 教练档案、专长、课时费                                               | `/api/coaches`                                |
| `/courses`     | 课程管理     | 课程（团课/私教等）维护                                              | `/api/courses`                                |
| `/schedules`   | 课程排期     | 排期（课程 × 教练 × 时段 × 场馆 × 容量）、已预约人数                | `/api/schedules`                              |
| `/cards`       | 会员卡       | 开卡（选择会员与套餐、自动算到期日）、状态/剩余次数调整、删除        | `/api/cards`                                  |
| `/bookings`    | 课程预约     | 新增预约、状态流转（已预约/已完成/已取消）                           | `/api/bookings`                               |
| `/payments`    | 支付记录     | 登记缴费、按会员/会员卡查询、删除                                    | `/api/payments`                               |
| `/checkins`    | 签到记录     | 登记签到、签退、删除                                                 | `/api/checkins`                               |

除登录页外，全部页面位于 `(dashboard)` 布局组，共用侧边栏 + 顶栏（含后端健康状态徽标 `UP/DOWN`）。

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
│  │     ├─ dashboard/page.tsx      # 经营总览
│  │     ├─ members/page.tsx        # 会员管理
│  │     ├─ plans/page.tsx          # 套餐管理
│  │     ├─ coaches/page.tsx        # 教练管理
│  │     ├─ courses/page.tsx        # 课程管理
│  │     ├─ schedules/page.tsx      # 课程排期
│  │     ├─ cards/page.tsx          # 会员卡
│  │     ├─ bookings/page.tsx       # 课程预约
│  │     ├─ payments/page.tsx       # 支付记录
│  │     └─ checkins/page.tsx       # 签到记录
│  ├─ components/
│  │  ├─ layout/                    # AppShell / Sidebar / Topbar
│  │  ├─ auth/login-view.tsx        # 登录页视图
│  │  ├─ modules/                   # 10 个业务视图（*-view.tsx），与路由一一对应
│  │  └─ ui/                        # 基础组件：Button / Card / Badge / Avatar / Modal / ConfirmDialog /
│  │                                #   Alert / Field / Table / Pagination / PageHeader / 表单样式
│  ├─ config/nav.ts                 # 侧边栏导航与路由表（单一数据源，面包屑自动推导）
│  ├─ hooks/                        # useAuthGuard（登录守卫）、useLogout
│  ├─ lib/                          # env（环境变量）/ http（请求封装）/ format（日期金额）/ constants（枚举字典）
│  ├─ services/                     # 12 个接口模块：auth / system / dashboard / member / plan / coach /
│  │                                #   course / schedule / card / booking / payment / checkin
│  ├─ stores/                       # Zustand：auth-store（登录态持久化）、ui-store（侧边栏/抽屉）
│  └─ types/                        # api.ts（统一响应、分页）、domain.ts（全部实体/枚举/Payload）
├─ .env.example
├─ next.config.ts
└─ package.json
```

## 架构约定

```text
页面（app/(dashboard)/<module>/page.tsx）
  → 视图组件（components/modules/<module>-view.tsx）
    → 服务层（services/<module>-service.ts）
      → lib/http.ts（拼接 BASE_URL、Bearer token、超时/取消、解包 Result）
        → Spring Boot /api
```

- **路由**：文件系统路由（App Router）。新增页面两步走：① `src/config/nav.ts` 登记导航；② `src/app/(dashboard)/<path>/page.tsx` 创建页面。
- **状态管理（Zustand）**：
  - `useAuthStore`：`token` / `user`，`persist` 持久化到 `localStorage`（key `gym-auth`），刷新页面自动恢复；
  - `useUiStore`：侧边栏折叠、移动端导航抽屉。
- **登录守卫**：`AppShell` 调用 `useAuthGuard()`，等待会话恢复完成后无 token 自动跳转 `/login`；`http.ts` 收到 401 时清空会话并跳回登录页。
- **HTTP 客户端**（`src/lib/http.ts`）：拼接 `NEXT_PUBLIC_API_BASE_URL`、注入 `Authorization: Bearer <token>`、处理 query 参数、超时与取消、解包 `{ code, message, data }`、归一化 `ApiError`。
- **响应体约定**：成功 `{ code: 0, message: "ok", data: ... }`；失败 `{ code: 非0, message: "错误描述", data: null }`（HTTP 状态码同步映射为 400/401/404/409/500）；分页 `data` 为 `{ list, total, page, size }`，`page` 从 1 开始。
- **枚举字典**：`src/lib/constants.ts` 统一维护状态、角色、支付方式等中文标签与徽标颜色，视图层只引用 `statusMeta(map, value)`。
- **样式**：Tailwind CSS 4（`@import "tailwindcss"` + `@theme` 字体变量），无第三方 UI 库；图标用 `lucide-react`。
- **数据加载**：列表页统一用 `load()` + `useEffect` 经 `window.setTimeout(..., 0)` 触发（规避 React 19 `react-hooks/set-state-in-effect`），搜索条件变化重置到第 1 页。

## 如何新增一个业务模块

1. `src/types/domain.ts` 追加实体、枚举与 Payload 类型；
2. `src/services/<module>-service.ts` 用 `http.get/post/put/delete` 封装接口（可参照 `member-service.ts`）；
3. `src/lib/constants.ts` 追加枚举标签映射（如有）；
4. `src/components/modules/<module>-view.tsx` 复用 `components/ui/*`（表格、分页、弹窗、确认框、Alert）编写视图；
5. `src/app/(dashboard)/<module>/page.tsx` 挂载视图，`src/config/nav.ts` 登记导航。

## 常见问题

- **登录报「无法连接后端服务」**：确认后端已在 `8080` 启动、`NEXT_PUBLIC_API_BASE_URL` 包含 `/api`。
- **跨域报错**：后端 `WebConfig` 仅放行 `http://localhost:*` / `http://127.0.0.1:*`，用其他主机名访问需同步调整 `allowedOriginPatterns`。
- **端口冲突**：`npm run dev -- -p 3001`（或 `npm run start -- -p 3001`），CORS 已放行任意 localhost 端口。
- **登录后刷新回到登录页**：确认浏览器未禁用 `localStorage`；`useAuthGuard` 依赖 `gym-auth` 缓存恢复会话。
- **列表页提示「未登录或登录已过期」**：JWT 默认有效期 7200 秒（`app.jwt.expire-seconds`），重新登录即可。
