# 后端说明（Spring Boot）

## 1. 概述

健身房会员管理系统的后端服务，基于 **Spring Boot 3.3.6 + Java 17 + Spring Data JPA**，按 `Controller → Service → Repository → Entity` 分层实现，提供 REST 风格 JSON 接口，统一使用 `/api` 前缀，默认端口 `8080`。

- 数据模型严格对应 ER 图：`plan 套餐`、`member 会员`、`coach 教练`、`course 课程`、`schedule 排期`、`member_card 会员卡`、`booking 预约`、`payment 支付`、`checkin 签到`，另加 `sys_user` 系统用户表支撑登录鉴权。
- 认证：无状态 JWT（HS256，JDK `HmacSHA256` + Jackson 自实现），密码使用 BCrypt 存储。
- 数据库：**默认使用本地嵌入式 H2 文件库**（`MODE=MySQL` 兼容模式，数据持久化到 `backend/data/gym.mv.db`，`ddl-auto: update` 自动建表），**无需安装 MySQL 即可直接启动**；目标生产库为 MySQL 8.0，启用 `mysql` profile 后使用根目录 `database/schema.sql` 建好的 10 张表（`ddl-auto: none`）。

## 2. 技术依赖（`pom.xml`）

| 依赖 | 用途 |
| :--- | :--- |
| `spring-boot-starter-web` | REST 接口、Jackson、内嵌 Tomcat |
| `spring-boot-starter-data-jpa` | ORM 与 Repository |
| `spring-boot-starter-validation` | DTO 参数校验（`@Valid`） |
| `mysql-connector-j` | MySQL 驱动（runtime） |
| `spring-security-crypto` | 仅使用 `BCryptPasswordEncoder`，未启用 Spring Security 过滤器链 |
| `lombok` | 简化实体 / DTO / VO 样板代码 |
| `h2`（runtime） | 默认本地数据库（文件持久化、MySQL 兼容模式）与自动化测试 |
| `spring-boot-starter-test` | JUnit 5 + MockMvc 集成测试 |

## 3. 包结构

```text
com.example.gym
├─ GymApplication.java          # 启动类
├─ common/
│  ├─ Result.java               # 统一响应体：{ code, message, data }，成功 code=0
│  ├─ PageVO.java               # 统一分页结构：{ list, total, page, size }（page 从 1 开始）
│  ├─ PageUtils.java            # page/size 归一化与排序（按 id 倒序）
│  ├─ BizException.java         # 业务异常（携带业务码，如 404/409）
│  └─ GlobalExceptionHandler.java # 全局异常 → 统一响应 + 对应 HTTP 状态码
├─ config/
│  ├─ WebConfig.java            # CORS 放行 + 登录拦截器注册
│  └─ DataInitializer.java      # 启动初始化：演示账号 + 可选演示业务数据
├─ security/
│  ├─ JwtUtil.java              # HS256 JWT 生成与校验
│  ├─ AuthInterceptor.java      # 校验 Authorization: Bearer <token>
│  └─ AuthContext.java          # 当前请求用户上下文（ThreadLocal）
├─ controller/                  # 11 个控制器：Auth/Health/Dashboard + 9 个业务模块
├─ service/                     # 业务逻辑与规则校验（含事务）
├─ repository/                  # Spring Data JPA 接口（10 个）
├─ entity/                      # JPA 实体（与数据库表一一映射）
├─ dto/                         # 请求入参（含 Jakarta Validation 注解）
└─ vo/                          # 响应视图对象（实体 → VO 转换，不直接暴露实体）
```

## 4. 配置说明

主配置文件 `src/main/resources/application.yml`（默认：本地 H2 文件库）：

| 配置项 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `server.port` | `8080` | 服务端口 |
| `spring.datasource.url` | `jdbc:h2:file:./data/gym;MODE=MySQL;...` | 相对启动目录（`backend/`）的本地文件库，数据存 `data/gym.mv.db` |
| `spring.datasource.username` / `password` | `sa` / 空 | H2 默认账号 |
| `spring.jpa.hibernate.ddl-auto` | `update` | H2 下按实体自动建表/增量更新 |
| `app.jwt.secret` | 内置演示密钥 | 环境变量 `JWT_SECRET`，生产环境务必替换（≥32 字节） |
| `app.jwt.expire-seconds` | `7200` | token 有效期（秒），即 2 小时 |
| `app.seed-demo-data` | `true` | 首次启动且套餐表为空时写入演示业务数据；环境变量 `APP_SEED_DEMO_DATA` |

Profile 切换：

| Profile | 文件 | 用途 |
| :--- | :--- | :--- |
| 默认（不指定） | `application.yml` | 本地 H2 文件库（`MODE=MySQL` + `ddl-auto: update`），免安装数据库即开即用 |
| `mysql` | `application-mysql.yml` | 连接 MySQL 8.0：`jdbc:mysql://${DB_HOST:localhost}:${DB_PORT:3306}/${DB_NAME:gym}`，账号 `${DB_USERNAME:root}` / `${DB_PASSWORD:root}`，`ddl-auto: none`，表结构由 `database/schema.sql` 维护 |
| `test` | `src/test/resources/application-test.yml` | 自动化测试：H2 内存库（`create-drop`）、关闭演示数据 |

## 5. 启动与构建

```bash
cd backend

# 1) 默认启动（本地 H2 文件库，无需安装数据库；首次启动自动建表并写入演示数据）
mvn spring-boot:run
# 或直接运行已打包的 jar（当前目录保持为 backend/，确保 data/gym.mv.db 生成在此目录下）
java -jar target/gym-management-0.0.1-SNAPSHOT.jar

# 2) 使用 MySQL（需先在仓库根目录执行 database/schema.sql 建库建表）
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
# 或指定连接信息（Windows PowerShell 用 $env:DB_PASSWORD="your_password"）：
DB_HOST=localhost DB_PORT=3306 DB_NAME=gym DB_USERNAME=root DB_PASSWORD=your_password \
  java -jar target/gym-management-0.0.1-SNAPSHOT.jar --spring.profiles.active=mysql

# 3) 运行自动化测试（H2 内存库，无需 MySQL）
mvn test

# 4) 打包
mvn -DskipTests package
```

启动成功后访问 `GET http://localhost:8080/api/health` 应返回 `data.status = "UP"`。
重置本地数据：停止后端后删除 `backend/data/` 目录，再次启动即重新生成演示数据。

> 版本说明：项目使用 Spring Boot 3.3.6（而非 3.3.5），以修复 3.3.x 在 Windows 非 ASCII 路径（如含中文的项目目录）下 `mvn spring-boot:run` 因类路径参数文件编码不一致导致 `ClassNotFoundException: com.example.gym.GymApplication` 的问题；若需改用其他版本，请保持 3.3.6 及以上。

### 启动初始化（`DataInitializer`）

1. **演示账号（始终执行）**：若 `sys_user` 中不存在则创建：
   - `admin / 123456`（ADMIN，系统管理员）
   - `staff / 123456`（STAFF，前台小周）
   - 密码均以 BCrypt 哈希存储，后续启动不会重复创建或重置已有账号密码。
2. **演示业务数据（`app.seed-demo-data=true` 且 `plan` 表为空时执行）**：
   - 4 个套餐：月卡 299/30 天、季卡 799/90 天、年卡 2599/365 天、10 次卡 199/60 天
   - 4 名教练、5 门课程（力量入门/晨间瑜伽/动感单车/核心塑形/自由泳进阶）、5 个未来排期
   - 6 名会员（其中 1 名冻结）、4 张会员卡、5 条预约（含 1 条已取消）、4 笔支付、3 条签到（含今日 2 条）
   - 日期均基于启动当天动态生成，仪表盘「今日签到」等统计可直接看到数据。

## 6. 鉴权与安全

1. `POST /api/auth/login` 校验账号密码（BCrypt `matches`），成功签发 JWT。
2. JWT payload 包含 `sub`（用户 ID）、`username`、`role`、`iat`、`exp`，使用 HS256 签名。
3. `AuthInterceptor` 拦截 `/api/**`，放行：
   - `OPTIONS` 预检请求
   - `/api/auth/login`
   - `/api/health`
4. 拦截器解析 `Authorization: Bearer <token>`：签名错误、格式错误或过期时直接返回 HTTP `401` 与统一 JSON：
   ```json
   { "code": 401, "message": "未登录或登录已过期，请重新登录", "data": null }
   ```
5. 校验通过后把用户信息写入 `AuthContext`（ThreadLocal），请求结束清理；`GET /api/auth/me` 可获取当前登录用户。
6. 由于 JWT 无状态，`POST /api/auth/logout` 仅作为统一调用约定返回成功，实际注销由前端清除本地 token 完成。
7. CORS：`WebConfig#addCorsMappings` 放行 `http://localhost:*` 与 `http://127.0.0.1:*`，允许常用方法与全部请求头（含 `Authorization`），预检缓存 3600 秒。

## 7. 统一响应与错误码

成功：

```json
{ "code": 0, "message": "ok", "data": { } }
```

失败（`GlobalExceptionHandler` 根据业务码映射 HTTP 状态码）：

| 业务码 / HTTP 状态 | 触发场景 |
| :--- | :--- |
| `400` | 参数校验失败（`@Valid`）、请求体 JSON/日期格式错误、参数类型错误、业务校验不通过（如结束时间早于开始时间、容量小于已预约人数） |
| `401` | 未登录、token 无效/过期、账号或密码错误 |
| `404` | 资源不存在（会员/套餐/课程/排期/会员卡/预约/支付/签到等） |
| `409` | 数据冲突：手机号/编码/卡号重复；重复预约、名额已满；已签退重复签退；下游存在关联数据禁止删除；停售套餐开卡等 |
| `500` | 未预期异常（日志记录堆栈，响应不暴露内部细节） |

字段校验错误信息格式：`字段名: 提示; 字段名: 提示`。

## 8. 分页与查询约定

- 请求参数：`page`（从 1 开始，默认 1）、`size`（默认 10，最大 500）。
- 排序：默认按主键 `id` 倒序。
- 响应结构：`data = { list, total, page, size }`。
- 各模块筛选参数：
  - 会员：`name`（姓名模糊）、`status`
  - 套餐：`name`（名称模糊）、`status`
  - 教练：`name`（姓名模糊）、`status`
  - 课程：`name`（名称模糊）、`type`
  - 排期：`courseId`、`coachId`
  - 会员卡：`cardNo`（模糊）、`status`、`memberId`
  - 预约：`memberId`、`scheduleId`、`status`
  - 支付：`memberId`、`cardId`
  - 签到：`memberId`、`cardId`

## 9. 各模块业务规则

| 模块 | 关键规则 |
| :--- | :--- |
| 会员 | 手机号唯一（6-20 位数字）；状态 `ACTIVE/FROZEN/CANCELLED`；存在会员卡、预约、支付或签到记录时禁止删除 |
| 套餐 | 套餐编码唯一；价格 ≥ 0、有效天数 ≥ 1；状态 `ACTIVE/INACTIVE`；被会员卡引用时禁止删除 |
| 教练 | 手机号可空，非空时唯一；课时费 ≥ 0；状态 `ACTIVE/INACTIVE`；存在排期时禁止删除 |
| 课程 | 课程编码唯一；时长 ≥ 1 分钟、价格 ≥ 0；存在排期时禁止删除 |
| 排期 | 课程与教练必须存在；结束时间晚于开始时间；容量 ≥ 1 且更新时不得小于当前有效预约数；存在预约记录时禁止删除；返回 `bookedCount`（不含已取消预约） |
| 会员卡 | 会员与套餐必须存在；停售套餐不可开卡；卡号可留空自动生成（`C` + `yyyyMMddHHmmss` + 3 位随机数）；生效日默认当天、到期日默认 `生效日 + 套餐有效天数`；状态 `ACTIVE/EXPIRED/FROZEN/EXHAUSTED`；存在支付或签到记录时禁止删除 |
| 预约 | 仅 `ACTIVE` 会员可预约；唯一键 `(member_id, schedule_id)`；已取消的预约再次预约时复用原记录并恢复为 `BOOKED`；有效预约数（非 `CANCELLED`）达到容量返回 409；状态 `BOOKED/ATTENDED/CANCELLED/NO_SHOW` |
| 支付 | 会员与会员卡必须存在且会员卡属于该会员；金额 > 0；支付方式 `CASH/WECHAT/ALIPAY/CARD`；支付时间留空取当前时间 |
| 签到 | 会员卡必须属于该会员且状态为 `ACTIVE`；签到时间留空取当前时间；签退接口 `PUT /api/checkins/{id}/checkout`，重复签退返回 409 |
| 仪表盘 | 实时统计：会员数、会员卡数、有效会员卡数、教练数、课程数、排期数、待上课预约数（`BOOKED`）、今日签到数、累计营收（支付金额合计） |

## 10. 测试

`src/test/java/com/example/gym/ApiIntegrationTest.java` 使用 `@SpringBootTest + MockMvc + H2（test profile）`，包含 3 个测试方法：

1. `healthIsPublicAndProtectedApiRequiresToken`：健康检查公开、受保护接口未带 token 返回 401、错误密码登录返回 401。
2. `corsPreflightAllowsFrontendOrigin`：`OPTIONS` 预检返回 `Access-Control-Allow-Origin: http://localhost:3000`。
3. `fullBusinessFlow`：登录 → 新增会员/套餐/教练/课程/排期/开卡/预约/支付/签到/签退 → 仪表盘统计 → 重复数据与引用保护 409 → 分页筛选 → 级联清理全链路。

运行：`mvn test`（测试使用 H2，无需 MySQL）。
