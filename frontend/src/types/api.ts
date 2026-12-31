/**
 * 后端统一响应体（与 Spring Boot 侧 GlobalResponseAdvice 约定保持一致）
 * 成功：{ code: 0, message: "ok", data: ... }
 * 失败：{ code: 非0业务码, message: "错误描述", data: null }
 */
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp?: string;
}

/** 统一分页结构，page 从 1 开始，size 默认 10 */
export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  size: number;
}

/** 分页查询公共参数 */
export interface PageQuery {
  page?: number;
  size?: number;
  keyword?: string;
}
