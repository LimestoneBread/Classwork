/**
 * 前端运行时环境变量（NEXT_PUBLIC_* 会在构建时内联到浏览器产物中）。
 * 注意：Next.js 只会内联以字面量形式书写的 process.env.NEXT_PUBLIC_XXX，不要动态拼接。
 */
export const env = {
  /** Spring Boot 后端地址（含 /api 前缀） */
  apiBaseUrl: (
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api"
  ).replace(/\/+$/, ""),
  /** 请求超时（毫秒） */
  timeout: Number(process.env.NEXT_PUBLIC_API_TIMEOUT ?? 10000),
  /** 系统名称 */
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "GymPro 健身房会员管理系统",
} as const;
