# 基于 Spring Boot 的健身房会员管理系统

> **第二组** 项目仓库 · 前端（Next.js + React） + 后端（Spring Boot） + 数据库（MySQL / 本地 H2）三段完整实现并已联调

## 项目简介

本项目为软件工程实践课程项目，按 ER 图完整设计并实现了健身房会员管理系统，覆盖 **套餐、会员、会员卡、教练、课程、排期、预约、支付、签到** 九大业务对象，以及登录鉴权、仪表盘统计等基础能力。

- **前端**：Next.js 16（App Router）+ React 19 + TypeScript + Tailwind CSS 4 + Zustand，10 个业务页面全部对接真实接口
- **后端**：Spring Boot 3.3.5 + Java 17 + Spring Data JPA + Validation，JWT 登录鉴权 + 统一响应体 + 全局异常处理
- **数据库**：目标库 MySQL 8.0，10 张表（9 张 ER 业务表 + 系统用户表），外键、唯一约束、索引齐全（见 `database/schema.sql`）；**本地运行默认使用内置 H2 文件库（MySQL 兼容模式，数据存 `backend/data/gym.mv.db`），无需安装 MySQL 即可直接启动**，切换 MySQL 只需启用 `mysql` profile

## 技术栈

| 层次 | 技术 | 版本 / 说明 |
| :--- | :--- | :--- |
| 前端 | Next.js（App Router） | 16.5.3 |
| 前端 | React / React DOM | 19.3.1 |
| 前端 | TypeScript | 5.x（strict 模式） |
| 前端 | Tailwind CSS | 4.3.3（`@tailwindcss/turbopack` loader） |
| 前端 | Zustand | 5.x（登录态持久化到 localStorage） |
| 前端 | lucide-react | 1.96.0（图标） |
| 后端 | Spring Boot | 3.3.5 |
| 后端 | Java | 17 |
| 后端 | Spring Web / Data JPA / Validation | `spring-boot-starter-web`、`spring-boot-starter-data-jpa`、`spring-boot-starter-validation` |
| 后端 | JWT | 自实现 HS256（JDK HmacSHA256 + Jackson，无额外依赖） |
| 后端 | 密码加密 | `spring-security-crypto`（BCrypt） |
| 数据库 | H2（本地默认，文件持久化） | 嵌入式数据库，`MODE=MySQL` 兼容模式，数据存 `backend/data/gym.mv.db`，免安装 MySQL |
| 数据库 | MySQL | 8.0+（`mysql-connector-j`），目标部署库，`mysql` profile 启用，表结构见 `database/schema.sql` |
| 测试 | JUnit 5 + MockMvc + H2 | `mvn test` 自动运行接口集成测试 |

## 功能模块

| 模块 | 前端路由 | 核心功能 |
| :--- | :--- | :--- |
| 登录 | `/login` | 账号密码登录，JWT 存储在 localStorage，未登录自动跳转登录页 |
| 仪表盘 | `/dashboard` | 会员数、有效卡数、课程/排期数、待上课预约、今日签到、累计营收等实时统计 + 模块快捷入口 |
| 会员管理 | `/members` | 会员档案分页/搜索/状态筛选，新增、编辑、删除（有关联数据时禁止删除） |
| 会员卡类型 | `/plans` | 套餐（月卡/季卡/年卡/次卡）价格、有效天数、在售状态维护 |
| 会员卡 | `/cards` | 开通会员卡（自动生成卡号、按套餐有效天数计算到期日）、卡状态/剩余次数/有效期维护 |
| 支付记录 | `/payments` | 会员办卡支付流水登记（支付方式、金额、时间）与删除 |
| 教练管理 | `/coaches` | 教练档案、专长、课时费、在职状态维护 |
| 课程管理 | `/courses` | 课程模板（编码、名称、类型、时长、价格）维护 |
| 排期管理 | `/schedules` | 为课程安排授课教练、上课时间、场地、容量；展示已约/容量 |
| 课程预约 | `/bookings` | 为会员预约排期（校验容量与重复预约），到课/取消/恢复/删除 |
| 签到记录 | `/checkins` | 有效会员卡入场签到、签退与删除 |

## 项目结构

```text
Classwork/
├─ backend/                     # Spring Boot 后端
│  ├─ src/main/java/com/example/gym/
│  │  ├─ common/                # Result、PageVO、BizException、全局异常、分页工具
│  │  ├─ config/                # WebConfig（CORS/拦截器）、DataInitializer（种子数据）
│  │  ├─ security/              # JwtUtil、AuthInterceptor、AuthContext
│  │  ├─ controller/            # 11 个 REST 控制器
│  │  ├─ service/               # 业务逻辑（10 个 Service + Auth/Dashboard）
│  │  ├─ repository/            # Spring Data JPA 仓库
│  │  ├─ entity/                # 10 个实体（与表一一对应）
│  │  ├─ dto/ vo/               # 入参校验对象 / 响应视图对象
│  │  └─ GymApplication.java
│  ├─ src/main/resources/       # application.yml（默认 H2 文件库）、application-mysql.yml（MySQL profile）
│  ├─ src/test/                 # 接口集成测试（H2）
│  ├─ pom.xml
│  └─ README.md                 # 后端说明文档
├─ frontend/                    # Next.js 前端
│  ├─ src/app/                  # App Router 路由（(auth)/login、(dashboard)/**）
│  ├─ src/components/           # layout / auth / ui 基础组件 / modules 业务视图
│  ├─ src/services/             # 12 个接口服务（auth、system、dashboard + 9 个业务模块）
│  ├─ src/types/                # 接口与领域类型
│  ├─ src/stores/ hooks/ lib/   # Zustand 状态、登录守卫、HTTP 客户端、格式化工具
│  ├─ .env.example
│  └─ package.json
├─ database/
│  ├─ schema.sql                # MySQL 建库建表脚本（10 张表）
│  └─ README.md                 # 数据库设计说明与字段字典
├─ API.md                       # 全部 REST 接口文档（请求/响应示例、错误码）
└─ README.md
```

更详细的文档：[后端说明](backend/README.md) · [数据库设计](database/README.md) · [API 接口文档](API.md)

## 快速开始

### 环境要求

- JDK 17、Maven 3.9+（后端；也可用 IDEA 内置 Maven）
- Node.js ≥ 20.9、npm ≥ 10（前端）
- **无需安装数据库**：后端默认使用内置 H2 文件库（MySQL 兼容模式），首次启动自动建表并写入演示数据
- （可选）MySQL 8.0+：如需使用 MySQL，见下方「使用 MySQL（可选）」

### 1. 启动后端（端口 8080，免数据库安装）

```bash
cd backend

# 说明：需本机已安装 Maven 并在 PATH 中（或用 IDEA 内置 Maven 运行 GymApplication）
mvn spring-boot:run
# 已执行 mvn package 打包后，也可直接运行生成的 jar：
# java -jar target/gym-management-0.0.1-SNAPSHOT.jar
```

- 默认数据源为 H2 文件库，数据文件位于 `backend/data/gym.mv.db`（重启后数据保留；删除 `backend/data/` 即重置为全新演示数据）。
- 首次启动会自动创建演示账号（`admin` / `staff`，密码均为 `123456`），并在 `app.seed-demo-data=true` 且套餐表为空时写入一套演示业务数据（6 名会员、4 个套餐、4 名教练、5 门课程、5 个排期、4 张会员卡、5 条预约、4 笔支付、3 条签到），方便直接演示。可用环境变量 `APP_SEED_DEMO_DATA=false` 关闭（或在 `application.yml` 中修改）。
- 健康检查：<http://localhost:8080/api/health>

#### 使用 MySQL（可选）

```bash
# 1) 初始化 MySQL 库表（创建 gym 库与 10 张表），在项目根目录执行
mysql -uroot -p < database/schema.sql

# 2) 以 mysql profile 启动后端：默认连接 localhost:3306/gym（root/root），可用环境变量覆盖
cd backend
DB_HOST=localhost DB_PORT=3306 DB_NAME=gym DB_USERNAME=root DB_PASSWORD=你的密码 \
  mvn spring-boot:run -Dspring-boot.run.profiles=mysql
# 或：java -jar target/gym-management-0.0.1-SNAPSHOT.jar --spring.profiles.active=mysql
```

> `schema.sql` 包含 `DROP TABLE IF EXISTS`，用于重建业务表，请勿在已有正式数据的库上直接重复执行。MySQL 模式下 `ddl-auto: none`，表结构完全由该脚本维护。

### 2. 启动前端（端口 3000）
```bash
cd frontend
npm install
cp .env.example .env.local   # 默认值即可：NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api
npm run dev
```

浏览器访问 <http://localhost:3000>，使用演示账号登录：

| 账号 | 密码 | 角色 |
| :--- | :--- | :--- |
| admin | 123456 | 系统管理员 |
| staff | 123456 | 前台运营 |

### 一键检查（可选）

```bash
# 后端：接口集成测试（H2，覆盖登录鉴权、全模块 CRUD、业务规则、CORS）
cd backend && mvn test

# 前端：Lint + 类型检查 + 生产构建
cd frontend && npm run lint && npm run typecheck && npm run build
```

## 前后端联调约定

| 约定项 | 说明 |
| :--- | :--- |
| 接口前缀 | 后端统一 `/api`，前端通过 `NEXT_PUBLIC_API_BASE_URL` 配置（默认 `http://localhost:8080/api`） |
| 统一响应 | 成功 `{ "code": 0, "message": "ok", "data": ... }`；失败 `{ "code": 非0, "message": "错误描述", "data": null }`，HTTP 状态码同步语义（400/401/404/409/500） |
| 鉴权 | 登录返回 JWT，前端存于 Zustand（localStorage key `gym-auth`），每次请求携带 `Authorization: Bearer <token>`；401 时前端自动清空登录态并跳回登录页 |
| 跨域 | 后端对 `http://localhost:*`、`http://127.0.0.1:*` 放行 CORS（含预检请求与 `Authorization` 头） |
| 分页 | 请求参数 `page`（从 1 开始）、`size`（默认 10）；响应 `data = { list, total, page, size }` |
| 日期时间 | `LocalDateTime` 使用 `yyyy-MM-ddTHH:mm:ss`，`LocalDate` 使用 `yyyy-MM-dd`，前端以本地时区展示 |

## 核心业务规则

- 手机号（会员/教练）、套餐编码、课程编码、卡号、用户名全局唯一；重复返回 409。
- 会员卡开卡时自动生成卡号（`C + 时间戳 + 3 位随机数`），到期日 = 生效日期（默认当天）+ 套餐有效天数；停售套餐不可开卡。
- 排期结束时间必须晚于开始时间；容量不能小于已预约人数；已有预约的排期不可删除。
- 预约：仅正常状态会员可预约；同一会员对同一排期只能有一个有效预约（取消后可恢复）；有效预约数达到容量后拒绝新预约。
- 支付：所选会员卡必须属于所选会员。
- 签到：仅会员本人名下且状态为「有效」的会员卡可签到；已签退的记录不可重复签退。
- 引用保护：会员/套餐/教练/课程/会员卡/排期在存在下游业务数据时禁止删除，返回 409 与明确提示。

## 团队分工

| 角色 | 成员 |
| :--- | :--- |
| **项目组长** | [HZY147258369](https://github.com/HZY147258369) |
| **全栈检测工程师** | [LimestoneBread](https://github.com/LimestoneBread) |
| **后端微服务开发工程师** | [wangxiaomingqwq](https://github.com/wangxiaomingqwq) |
| **前端开发工程师** | [XCX987654321](https://github.com/XCX987654321) |
| **部署&文档工程师** | [1idele](https://github.com/1idele) |
