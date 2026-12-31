# 数据库设计说明（MySQL）

## 1. 概述

- **数据库名**：`gym`，字符集 `utf8mb4`，排序规则 `utf8mb4_unicode_ci`，引擎 `InnoDB`
- **建库建表脚本**：[`schema.sql`](./schema.sql)
- **表数量**：10 张 = ER 图 9 个业务对象（7 个实体 + 由带属性关系展开的 3 张关系表，其中「预约」本身即 M:N 关系实体） + 1 张系统用户表 `sys_user`
- **时间精度**：`DATETIME(6)` 保存时间戳（与 Java `LocalDateTime` 对应），`DATE` 保存日期（与 `LocalDate` 对应）

> 实际清单：`plan 套餐`、`member 会员`、`member_card 会员卡`、`coach 教练`、`course 课程`、`schedule 排期`、`booking 预约`、`payment 支付`、`checkin 签到`、`sys_user 系统用户`，共 10 张。

> **运行方式说明**：`schema.sql` 是目标数据库 MySQL 8.0 的建库建表脚本（正式部署 / `mysql` profile 使用）。考虑到验收环境可能未安装 MySQL，后端**默认以 H2 文件库（`MODE=MySQL` 兼容模式）运行**，由 Hibernate 依据 JPA 实体自动建表（表名、列、外键、唯一约束与 `schema.sql` 一致，见 `backend/README.md`），数据持久化在 `backend/data/gym.mv.db`，无需任何额外安装。两种模式共用同一套实体与业务代码。

## 2. ER 图与表结构映射

| ER 对象 | ER 属性 | 对应表 | 说明 |
| :--- | :--- | :--- | :--- |
| 套餐 | 套餐编码、套餐名称、价格、有效天数、状态 | `plan` | 主键 `id`，`plan_code` 唯一 |
| 会员 | 会员编号、姓名、手机号、性别、状态 | `member` | **主键 `id` 即会员编号**，`phone` 唯一，新增 `created_at` 入会时间 |
| 会员卡 | 卡号、卡状态、剩余次数、到期日期、生效日期 | `member_card` | 通过 `member_id`、`plan_id` 关联会员与套餐 |
| 教练 | 教练号、姓名、手机号、专长、课时费、状态 | `coach` | **主键 `id` 即教练号**，`phone` 可空且唯一 |
| 课程 | 课程编码、课程名、类型、时长、价格 | `course` | `course_code` 唯一；不直接关联教练/时间（由排期承载） |
| 排期 | 排期号、开始时间、结束时间、场地、容量 | `schedule` | 通过 `course_id`、`coach_id` 关联课程与教练 |
| 开通（套餐 1:N 会员卡） | — | `member_card.plan_id` | 外键 `fk_card_plan` |
| 持有（会员 1:N 会员卡） | — | `member_card.member_id` | 外键 `fk_card_member` |
| 支付（会员—会员卡） | 支付方式、金额 | `payment` | 额外记录 `pay_time`；外键关联 `member_id`、`card_id` |
| 签到 | 签到时间、签退时间 | `checkin` | 外键关联 `member_id`、`card_id`；`checkout_time` 可空表示未签退 |
| 安排（课程 1:N 排期） | — | `schedule.course_id` | 外键 `fk_schedule_course` |
| 授课（教练 1:N 排期） | — | `schedule.coach_id` | 外键 `fk_schedule_coach` |
| 预约（会员 M:N 排期） | 预约时间、预约状态 | `booking` | 唯一约束 `(member_id, schedule_id)` 防止重复预约 |
| （ER 之外补充） | 用户名、密码、昵称、角色 | `sys_user` | 支撑前端登录与 JWT 鉴权 |

### 关系基数

- 套餐 `1 : N` 会员卡（开通）
- 会员 `1 : N` 会员卡（持有）
- 会员 `1 : N` 支付；会员卡 `1 : N` 支付（支付同时关联会员与会员卡）
- 会员 `1 : N` 签到；会员卡 `1 : N` 签到
- 课程 `1 : N` 排期（安排）
- 教练 `1 : N` 排期（授课）
- 会员 `M : N` 排期（预约，通过 `booking` 表实现，带预约时间与预约状态）

## 3. 表结构字典

### 3.1 `sys_user` 系统用户表

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT | PK, AUTO_INCREMENT | 用户 ID |
| `username` | VARCHAR(50) | NOT NULL, UNIQUE(`uk_sys_user_username`) | 登录账号 |
| `password` | VARCHAR(100) | NOT NULL | 密码（BCrypt 哈希） |
| `nickname` | VARCHAR(50) | NOT NULL | 显示名称 |
| `role` | VARCHAR(20) | NOT NULL, DEFAULT 'STAFF' | 角色：`ADMIN` / `STAFF` / `COACH` |
| `created_at` | DATETIME(6) | NOT NULL, DEFAULT CURRENT_TIMESTAMP(6) | 创建时间 |

### 3.2 `plan` 套餐表

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT | PK, AUTO_INCREMENT | 主键 |
| `plan_code` | VARCHAR(30) | NOT NULL, UNIQUE(`uk_plan_code`) | 套餐编码 |
| `name` | VARCHAR(100) | NOT NULL | 套餐名称 |
| `price` | DECIMAL(10,2) | NOT NULL, DEFAULT 0.00 | 价格（元） |
| `valid_days` | INT | NOT NULL | 有效天数 |
| `status` | VARCHAR(20) | NOT NULL, DEFAULT 'ACTIVE' | 状态：`ACTIVE` 在售 / `INACTIVE` 停售 |

### 3.3 `member` 会员表

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT | PK, AUTO_INCREMENT | 会员编号 |
| `name` | VARCHAR(50) | NOT NULL | 姓名 |
| `phone` | VARCHAR(20) | NOT NULL, UNIQUE(`uk_member_phone`) | 手机号 |
| `gender` | VARCHAR(10) | NULL | 性别 |
| `status` | VARCHAR(20) | NOT NULL, DEFAULT 'ACTIVE' | 状态：`ACTIVE` 正常 / `FROZEN` 冻结 / `CANCELLED` 注销 |
| `created_at` | DATETIME(6) | NOT NULL, DEFAULT CURRENT_TIMESTAMP(6) | 入会时间 |

### 3.4 `coach` 教练表

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT | PK, AUTO_INCREMENT | 教练号 |
| `name` | VARCHAR(50) | NOT NULL | 姓名 |
| `phone` | VARCHAR(20) | NULL, UNIQUE(`uk_coach_phone`) | 手机号（可空，MySQL 唯一索引允许多个 NULL） |
| `specialty` | VARCHAR(100) | NULL | 专长 |
| `hourly_fee` | DECIMAL(10,2) | NOT NULL, DEFAULT 0.00 | 课时费（元/课时） |
| `status` | VARCHAR(20) | NOT NULL, DEFAULT 'ACTIVE' | 状态：`ACTIVE` 在职 / `INACTIVE` 离职 |

### 3.5 `course` 课程表

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT | PK, AUTO_INCREMENT | 主键 |
| `course_code` | VARCHAR(30) | NOT NULL, UNIQUE(`uk_course_code`) | 课程编码 |
| `name` | VARCHAR(100) | NOT NULL | 课程名称 |
| `type` | VARCHAR(50) | NULL | 课程类型（如 STRENGTH / YOGA / SPINNING / PILATES / SWIMMING / OTHER） |
| `duration` | INT | NOT NULL | 时长（分钟） |
| `price` | DECIMAL(10,2) | NOT NULL, DEFAULT 0.00 | 价格（元） |

### 3.6 `schedule` 排期表

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT | PK, AUTO_INCREMENT | 排期号 |
| `course_id` | BIGINT | NOT NULL, FK → `course(id)` | 课程 |
| `coach_id` | BIGINT | NOT NULL, FK → `coach(id)` | 授课教练 |
| `start_time` | DATETIME(6) | NOT NULL | 开始时间 |
| `end_time` | DATETIME(6) | NOT NULL | 结束时间 |
| `venue` | VARCHAR(100) | NULL | 场地 |
| `capacity` | INT | NOT NULL | 容量（人） |

索引：`idx_schedule_course(course_id)`、`idx_schedule_coach(coach_id)`、`idx_schedule_start(start_time)`。

### 3.7 `member_card` 会员卡表

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT | PK, AUTO_INCREMENT | 主键 |
| `card_no` | VARCHAR(30) | NOT NULL, UNIQUE(`uk_member_card_no`) | 卡号 |
| `member_id` | BIGINT | NOT NULL, FK → `member(id)` | 持卡会员 |
| `plan_id` | BIGINT | NOT NULL, FK → `plan(id)` | 套餐 |
| `status` | VARCHAR(20) | NOT NULL, DEFAULT 'ACTIVE' | 卡状态：`ACTIVE` 有效 / `EXPIRED` 过期 / `FROZEN` 冻结 / `EXHAUSTED` 次数用尽 |
| `remaining_count` | INT | NOT NULL, DEFAULT 0 | 剩余次数（次卡使用，期限卡可填 0） |
| `start_date` | DATE | NOT NULL | 生效日期 |
| `expire_date` | DATE | NOT NULL | 到期日期 |

索引：`idx_card_member(member_id)`、`idx_card_plan(plan_id)`。

### 3.8 `booking` 预约表

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT | PK, AUTO_INCREMENT | 主键 |
| `member_id` | BIGINT | NOT NULL, FK → `member(id)` | 会员 |
| `schedule_id` | BIGINT | NOT NULL, FK → `schedule(id)` | 排期 |
| `booking_time` | DATETIME(6) | NOT NULL, DEFAULT CURRENT_TIMESTAMP(6) | 预约时间 |
| `status` | VARCHAR(20) | NOT NULL, DEFAULT 'BOOKED' | 预约状态：`BOOKED` 已预约 / `ATTENDED` 已到课 / `CANCELLED` 已取消 / `NO_SHOW` 未到 |

索引：唯一约束 `uk_booking_member_schedule(member_id, schedule_id)`、`idx_booking_schedule(schedule_id)`。

### 3.9 `payment` 支付表

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT | PK, AUTO_INCREMENT | 主键 |
| `member_id` | BIGINT | NOT NULL, FK → `member(id)` | 付款会员 |
| `card_id` | BIGINT | NOT NULL, FK → `member_card(id)` | 关联会员卡 |
| `pay_method` | VARCHAR(20) | NOT NULL | 支付方式：`CASH` 现金 / `WECHAT` 微信 / `ALIPAY` 支付宝 / `CARD` 银行卡 |
| `amount` | DECIMAL(10,2) | NOT NULL | 支付金额（元） |
| `pay_time` | DATETIME(6) | NOT NULL, DEFAULT CURRENT_TIMESTAMP(6) | 支付时间 |

索引：`idx_payment_member(member_id)`、`idx_payment_card(card_id)`。

### 3.10 `checkin` 签到表

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT | PK, AUTO_INCREMENT | 主键 |
| `member_id` | BIGINT | NOT NULL, FK → `member(id)` | 会员 |
| `card_id` | BIGINT | NOT NULL, FK → `member_card(id)` | 会员卡 |
| `checkin_time` | DATETIME(6) | NOT NULL, DEFAULT CURRENT_TIMESTAMP(6) | 签到时间 |
| `checkout_time` | DATETIME(6) | NULL | 签退时间（为空表示尚未签退） |

索引：`idx_checkin_member(member_id)`、`idx_checkin_card(card_id)`、`idx_checkin_time(checkin_time)`。

## 4. 设计说明

1. **课程与排期分离**：按 ER 图，`course` 只保存课程模板（编码、名称、类型、时长、价格）；上课时间、场地、容量、授课教练统一放在 `schedule`，实现「安排：课程 1:N 排期」「授课：教练 1:N 排期」。
2. **预约是 M:N 关系实体**：`booking` 连接 `member` 与 `schedule`，而不是直接连接 `course`；唯一约束保证同一会员对同一排期只有一条记录，取消后可复用恢复。
3. **支付 / 签到为带属性的关系表**：均同时引用 `member` 与 `member_card`；业务层进一步校验会员卡必须属于所选会员。
4. **编号策略**：`member.id`、`coach.id` 分别直接充当会员编号、教练号；套餐编码、课程编码、卡号使用业务唯一键；卡号可由后端自动生成。
5. **金额类型**：统一 `DECIMAL(10,2)`，Java 侧对应 `BigDecimal`，避免浮点误差。
6. **不设级联删除**：外键未配置 `ON DELETE CASCADE`，删除父记录前由后端业务层检查下游数据并返回 409，防止误删业务流水。

## 5. 初始化与演示数据

### 5.1 执行脚本

```bash
# 在项目根目录执行（会重建 10 张表，请确认目标库没有需要保留的数据）
mysql -uroot -p < database/schema.sql
```

执行后可用以下 SQL 检查：

```sql
USE gym;
SHOW TABLES;                       -- 应显示 10 张表
SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'gym';
```

### 5.2 演示账号与演示数据

脚本只负责表结构，**不写入任何 DDL 之外的种子数据**。种子数据由后端 `DataInitializer` 在首次启动时写入：

- 账号（始终自动创建）：`admin / 123456`（ADMIN）、`staff / 123456`（STAFF），密码为 BCrypt 哈希
- 演示业务数据（`app.seed-demo-data=true` 且 `plan` 表为空时写入）：
  - 4 个套餐：`PLAN_MONTH` 月卡 299/30 天、`PLAN_QUARTER` 季卡 799/90 天、`PLAN_YEAR` 年卡 2599/365 天、`PLAN_10` 10 次卡 199/60 天
  - 4 名教练（含 1 名离职）、5 门课程、5 个排期、6 名会员（含 1 名冻结）
  - 4 张会员卡、5 条预约（含 1 条已取消）、4 笔支付（合计 3996.00 元）、3 条签到（含 1 条未签退）

关闭演示数据：在 `backend/src/main/resources/application.yml` 将 `app.seed-demo-data` 改为 `false`，或设置环境变量 `APP_SEED_DEMO_DATA=false`。

> **无 MySQL 环境**：后端默认使用 H2 文件库（MySQL 兼容模式），无需执行本脚本即可启动，Hibernate 会按实体自动建表并写入同样的演示数据（数据存 `backend/data/gym.mv.db`）。本脚本用于 MySQL 8.0 部署（`--spring.profiles.active=mysql`）或需要检查 / 导入标准 MySQL 表结构时。

## 6. 枚举字典汇总

| 分类 | 取值 | 含义 |
| :--- | :--- | :--- |
| 用户角色 `sys_user.role` | `ADMIN` / `STAFF` / `COACH` | 管理员 / 前台运营 / 教练 |
| 通用启用状态（套餐、教练） | `ACTIVE` / `INACTIVE` | 在售或在职 / 停售或离职 |
| 会员状态 | `ACTIVE` / `FROZEN` / `CANCELLED` | 正常 / 冻结 / 注销 |
| 会员卡状态 | `ACTIVE` / `EXPIRED` / `FROZEN` / `EXHAUSTED` | 有效 / 已过期 / 已冻结 / 次数用尽 |
| 预约状态 | `BOOKED` / `ATTENDED` / `CANCELLED` / `NO_SHOW` | 已预约 / 已到课 / 已取消 / 未到 |
| 支付方式 | `CASH` / `WECHAT` / `ALIPAY` / `CARD` | 现金 / 微信 / 支付宝 / 银行卡 |
