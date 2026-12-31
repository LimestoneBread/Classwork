# API 接口文档

## 1. 通用约定

| 项目 | 说明 |
| :--- | :--- |
| 基础地址 | `http://localhost:8080/api`（前端通过 `NEXT_PUBLIC_API_BASE_URL` 配置） |
| 数据格式 | 请求体与响应体均为 `application/json; charset=UTF-8` |
| 登录鉴权 | 除 `POST /api/auth/login` 与 `GET /api/health` 外，所有接口需携带请求头 `Authorization: Bearer <token>`；`POST /api/auth/logout` 也需携带有效 token |
| 日期格式 | 日期 `yyyy-MM-dd`；日期时间 `yyyy-MM-ddTHH:mm:ss`（本地时区，无时区偏移） |
| 分页参数 | `page` 从 1 开始（默认 1），`size` 默认 10（最大 500），默认按 `id` 倒序 |
| 金额格式 | 单位：元，JSON 数字（服务端 `BigDecimal`，两位小数） |

### 统一响应体

成功（`code` 恒为 `0`，HTTP 200）：

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

失败（`code` 与 HTTP 状态码一致，`data` 为 `null`）：

```json
{
  "code": 409,
  "message": "手机号已存在",
  "data": null
}
```

### 错误码

| code / HTTP 状态 | 含义 | 示例 message |
| :--- | :--- | :--- |
| `0` | 成功 | `ok` |
| `400` | 参数校验失败 / 格式错误 / 业务校验不通过 | `name: 姓名不能为空`、`结束时间必须晚于开始时间` |
| `401` | 未登录、token 无效或过期、账号密码错误 | `未登录或登录已过期，请重新登录`、`账号或密码错误` |
| `404` | 资源不存在 | `会员不存在` |
| `409` | 数据冲突 / 状态不允许 / 被引用禁止删除 | `手机号已存在`、`该排期名额已满`、`该套餐已被会员卡使用，无法删除` |
| `500` | 服务器内部错误 | `服务器内部错误` |

### 分页响应结构

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [],
    "total": 0,
    "page": 1,
    "size": 10
  }
}
```

---

## 2. 认证与系统

### 2.1 登录

- `POST /api/auth/login`（无需 token）

请求体：

```json
{ "username": "admin", "password": "123456" }
```

响应 `data`：

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 7200,
  "user": { "id": 1, "username": "admin", "nickname": "系统管理员", "role": "ADMIN" }
}
```

业务错误：`401` `账号或密码错误`；`400` 账号或密码为空。

### 2.2 退出登录

- `POST /api/auth/logout`（需 token，无请求体）→ `data: null`。JWT 无状态，前端同时清除本地 token。

### 2.3 当前登录用户

- `GET /api/auth/me` → `data`：`{ id, username, nickname, role }`

### 2.4 健康检查

- `GET /api/health`（无需 token）

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "status": "UP",
    "service": "gym-management",
    "timestamp": "2026-12-31T16:19:00.630813800+08:00",
    "message": "后端服务运行正常"
  }
}
```

### 2.5 仪表盘统计

- `GET /api/dashboard/stats`

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "memberCount": 6,
    "cardCount": 4,
    "activeCardCount": 4,
    "coachCount": 4,
    "courseCount": 5,
    "scheduleCount": 5,
    "activeBookingCount": 4,
    "todayCheckinCount": 2,
    "totalRevenue": 3996.00
  }
}
```

---

## 3. 会员管理 `/api/members`

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| GET | `/api/members?name=&status=&page=1&size=10` | 分页查询；`name` 姓名模糊，`status` 精确 |
| GET | `/api/members/{id}` | 详情 |
| POST | `/api/members` | 新增 |
| PUT | `/api/members/{id}` | 更新 |
| DELETE | `/api/members/{id}` | 删除（存在会员卡/预约/支付/签到记录时返回 409） |

请求体（新增/更新）：

```json
{
  "name": "张三",
  "phone": "13900002001",
  "gender": "男",
  "status": "ACTIVE"
}
```

字段规则：`name` 必填 ≤50 字符；`phone` 必填，6-20 位数字且唯一；`gender` 可选 ≤10 字符；`status` 可选 `ACTIVE` / `FROZEN` / `CANCELLED`（新增默认 `ACTIVE`）。

响应 `data`：

```json
{
  "id": 1,
  "name": "张三",
  "phone": "13900002001",
  "gender": "男",
  "status": "ACTIVE",
  "createdAt": "2026-12-31T16:18:59.501"
}
```

---

## 4. 套餐管理 `/api/plans`

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| GET | `/api/plans?name=&status=&page=1&size=10` | 分页查询；`name` 名称模糊，`status` 精确 |
| GET | `/api/plans/{id}` | 详情 |
| POST | `/api/plans` | 新增 |
| PUT | `/api/plans/{id}` | 更新 |
| DELETE | `/api/plans/{id}` | 删除（被会员卡引用时返回 409） |

请求体：

```json
{
  "planCode": "PLAN_MONTH",
  "name": "月卡",
  "price": 299.00,
  "validDays": 30,
  "status": "ACTIVE"
}
```

字段规则：`planCode` 必填 ≤30 且唯一；`name` 必填 ≤100；`price` 必填 ≥0；`validDays` 必填 ≥1；`status` 可选 `ACTIVE` / `INACTIVE`（默认 `ACTIVE`）。

响应 `data`：

```json
{
  "id": 1,
  "planCode": "PLAN_MONTH",
  "name": "月卡",
  "price": 299.00,
  "validDays": 30,
  "status": "ACTIVE"
}
```

---

## 5. 教练管理 `/api/coaches`

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| GET | `/api/coaches?name=&status=&page=1&size=10` | 分页查询 |
| GET | `/api/coaches/{id}` | 详情 |
| POST | `/api/coaches` | 新增 |
| PUT | `/api/coaches/{id}` | 更新 |
| DELETE | `/api/coaches/{id}` | 删除（名下存在排期时返回 409） |

请求体：

```json
{
  "name": "李强",
  "phone": "13800001001",
  "specialty": "力量训练",
  "hourlyFee": 200.00,
  "status": "ACTIVE"
}
```

字段规则：`name` 必填 ≤50；`phone` 可空，非空为 6-20 位数字且唯一；`specialty` ≤100；`hourlyFee` 必填 ≥0；`status` 可选 `ACTIVE` / `INACTIVE`。

响应 `data`：

```json
{
  "id": 1,
  "name": "李强",
  "phone": "13800001001",
  "specialty": "力量训练",
  "hourlyFee": 200.00,
  "status": "ACTIVE"
}
```

---

## 6. 课程管理 `/api/courses`

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| GET | `/api/courses?name=&type=&page=1&size=10` | 分页查询；`name` 模糊，`type` 精确 |
| GET | `/api/courses/{id}` | 详情 |
| POST | `/api/courses` | 新增 |
| PUT | `/api/courses/{id}` | 更新 |
| DELETE | `/api/courses/{id}` | 删除（已安排排期时返回 409） |

请求体：

```json
{
  "courseCode": "CRS001",
  "name": "力量入门",
  "type": "STRENGTH",
  "duration": 60,
  "price": 99.00
}
```

字段规则：`courseCode` 必填 ≤30 且唯一；`name` 必填 ≤100；`type` ≤50；`duration` 必填 ≥1（分钟）；`price` 必填 ≥0。

响应 `data`：

```json
{
  "id": 1,
  "courseCode": "CRS001",
  "name": "力量入门",
  "type": "STRENGTH",
  "duration": 60,
  "price": 99.00
}
```

---

## 7. 排期管理 `/api/schedules`

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| GET | `/api/schedules?courseId=&coachId=&page=1&size=10` | 分页查询；可按课程或教练筛选（`courseId` 优先） |
| GET | `/api/schedules/{id}` | 详情 |
| POST | `/api/schedules` | 新增 |
| PUT | `/api/schedules/{id}` | 更新（容量不得小于已预约人数） |
| DELETE | `/api/schedules/{id}` | 删除（存在预约记录时返回 409） |

请求体：

```json
{
  "courseId": 1,
  "coachId": 1,
  "startTime": "2027-01-01T10:00:00",
  "endTime": "2027-01-01T11:00:00",
  "venue": "力量区",
  "capacity": 12
}
```

字段规则：`courseId`、`coachId` 必填且对应记录存在；`startTime` / `endTime` 必填且结束晚于开始；`venue` ≤100；`capacity` 必填 ≥1。

响应 `data`：

```json
{
  "id": 1,
  "courseId": 1,
  "courseName": "力量入门",
  "courseType": "STRENGTH",
  "coachId": 1,
  "coachName": "李强",
  "startTime": "2027-01-01T10:00:00",
  "endTime": "2027-01-01T11:00:00",
  "venue": "力量区",
  "capacity": 12,
  "bookedCount": 1
}
```

> `bookedCount` 为有效预约数（不含已取消 `CANCELLED`）。

---

## 8. 会员卡 `/api/cards`

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| GET | `/api/cards?cardNo=&status=&memberId=&page=1&size=10` | 分页查询；传 `memberId` 时仅按会员过滤 |
| GET | `/api/cards/{id}` | 详情 |
| POST | `/api/cards` | 开通 / 发放会员卡 |
| PUT | `/api/cards/{id}` | 更新卡状态、剩余次数与有效期 |
| DELETE | `/api/cards/{id}` | 删除（存在支付或签到记录时返回 409） |

开卡请求体（`POST`）：

```json
{
  "memberId": 1,
  "planId": 2,
  "cardNo": "C20261231001",
  "remainingCount": 0,
  "startDate": "2026-12-31"
}
```

说明：`memberId`、`planId` 必填；`cardNo` 可留空，后端自动生成 `C + yyyyMMddHHmmss + 3 位随机数`；`remainingCount` 默认 0；`startDate` 默认当天；到期日 = 生效日 + 套餐 `validDays`（自动计算）；套餐非 `ACTIVE` 时返回 `409 套餐已停售，无法开通会员卡`。

更新请求体（`PUT`，字段均可选）：

```json
{
  "status": "ACTIVE",
  "remainingCount": 12,
  "startDate": "2026-12-31",
  "expireDate": "2027-03-31"
}
```

响应 `data`：

```json
{
  "id": 1,
  "cardNo": "C20261201001",
  "memberId": 1,
  "memberName": "张三",
  "planId": 2,
  "planName": "季卡",
  "status": "ACTIVE",
  "remainingCount": 12,
  "startDate": "2026-12-11",
  "expireDate": "2027-03-10"
}
```

---

## 9. 课程预约 `/api/bookings`

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| GET | `/api/bookings?memberId=&scheduleId=&status=&page=1&size=10` | 分页查询（`memberId` → `scheduleId` → `status` 优先级） |
| GET | `/api/bookings/{id}` | 详情 |
| POST | `/api/bookings` | 新增预约 |
| PUT | `/api/bookings/{id}` | 修改预约状态 |
| DELETE | `/api/bookings/{id}` | 删除预约（释放名额） |

新增请求体：

```json
{ "memberId": 1, "scheduleId": 1 }
```

规则：会员需为 `ACTIVE`；若该会员对该排期已存在有效预约返回 `409 该会员已预约此排期`；有效预约数 ≥ 排期容量返回 `409 该排期名额已满`；若此前预约已 `CANCELLED`，再次预约会复用原记录并恢复为 `BOOKED`。

修改状态请求体：

```json
{ "status": "ATTENDED" }
```

可选值：`BOOKED` / `ATTENDED` / `CANCELLED` / `NO_SHOW`；从非 `BOOKED` 恢复为 `BOOKED` 时同样校验容量。

响应 `data`：

```json
{
  "id": 1,
  "memberId": 1,
  "memberName": "张三",
  "memberPhone": "13900002001",
  "scheduleId": 1,
  "courseName": "力量入门",
  "coachName": "李强",
  "startTime": "2027-01-01T10:00:00",
  "endTime": "2027-01-01T11:00:00",
  "venue": "力量区",
  "bookingTime": "2026-12-31T13:19:00",
  "status": "BOOKED"
}
```

---

## 10. 支付记录 `/api/payments`

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| GET | `/api/payments?memberId=&cardId=&page=1&size=10` | 分页查询 |
| GET | `/api/payments/{id}` | 详情 |
| POST | `/api/payments` | 登记支付 |
| DELETE | `/api/payments/{id}` | 删除 |

请求体：

```json
{
  "memberId": 1,
  "cardId": 1,
  "payMethod": "WECHAT",
  "amount": 799.00,
  "payTime": "2026-12-31T10:00:00"
}
```

规则：`memberId`、`cardId` 必填，会员卡必须属于该会员（否则 `400 所选会员卡不属于该会员`）；`payMethod` 为 `CASH` / `WECHAT` / `ALIPAY` / `CARD`（默认 `CASH`）；`amount` 必填 > 0；`payTime` 可空，默认当前时间。

响应 `data`：

```json
{
  "id": 1,
  "memberId": 1,
  "memberName": "张三",
  "cardId": 1,
  "cardNo": "C20261201001",
  "payMethod": "WECHAT",
  "amount": 799.00,
  "payTime": "2026-12-11T16:19:00"
}
```

---

## 11. 签到记录 `/api/checkins`

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| GET | `/api/checkins?memberId=&cardId=&page=1&size=10` | 分页查询 |
| GET | `/api/checkins/{id}` | 详情 |
| POST | `/api/checkins` | 签到 |
| PUT | `/api/checkins/{id}/checkout` | 签退（无请求体） |
| DELETE | `/api/checkins/{id}` | 删除 |

签到请求体：

```json
{ "memberId": 1, "cardId": 1 }
```

规则：会员卡必须属于该会员且状态为 `ACTIVE`（否则 `400` 或 `409 会员卡状态异常（非有效状态），无法签到`）；签到时间取当前时间；重复签退返回 `409 该记录已签退`。

响应 `data`：

```json
{
  "id": 1,
  "memberId": 2,
  "memberName": "李四",
  "cardId": 2,
  "cardNo": "C20261201002",
  "checkinTime": "2026-12-31T08:30:00",
  "checkoutTime": null
}
```

---

## 12. CORS 说明

后端对 `http://localhost:*`、`http://127.0.0.1:*` 放行跨域：

- 允许方法：`GET, POST, PUT, PATCH, DELETE, OPTIONS`
- 允许请求头：`*`（包含 `Authorization`、`Content-Type`）
- 暴露响应头：`Authorization`
- 预检缓存：`3600` 秒

前端本地开发（`http://localhost:3000`）可直接访问 `http://localhost:8080/api`，无需配置代理。
