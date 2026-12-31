import { env } from "@/lib/env";
import { useAuthStore } from "@/stores/auth-store";
import type { ApiResponse } from "@/types/api";

/**
 * 业务异常：统一封装后端非 0 code、HTTP 错误、超时、网络异常。
 * 页面侧只需 catch (e) 后调用 getErrorMessage(e) 即可展示。
 */
export class ApiError extends Error {
  readonly code: number;
  readonly status?: number;

  constructor(message: string, code = -1, status?: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

type QueryValue = string | number | boolean | undefined | null;
type QueryParams = Record<string, QueryValue> | object;

interface RequestOptions {
  query?: QueryParams;
  body?: unknown;
  /** 是否携带 Authorization 头，默认 true；登录接口传 false */
  auth?: boolean;
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

function buildUrl(path: string, query?: QueryParams): string {
  const base = `${env.apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  if (!query) return base;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query) as [string, QueryValue][]) {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

async function request<T>(
  method: string,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { query, body, auth = true, signal, headers = {} } = options;

  const finalHeaders: Record<string, string> = {
    Accept: "application/json",
    ...headers,
  };
  if (body !== undefined) {
    finalHeaders["Content-Type"] = "application/json";
  }
  if (auth) {
    const token = useAuthStore.getState().token;
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  // 用 AbortController 实现超时控制；同时透传调用方传入的 signal（便于取消请求）
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.timeout);
  const onExternalAbort = () => controller.abort();
  signal?.addEventListener("abort", onExternalAbort);

  try {
    const response = await fetch(buildUrl(path, query), {
      method,
      headers: finalHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });

    // 401：登录态失效，清空本地会话；AppShell 的登录守卫监听 token 变化后会自动跳转登录页
    if (response.status === 401) {
      useAuthStore.getState().logout();
      throw new ApiError("登录已失效，请重新登录", 401, 401);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    let payload: ApiResponse<T> | null = null;
    try {
      payload = (await response.json()) as ApiResponse<T>;
    } catch {
      payload = null;
    }

    if (!payload) {
      throw new ApiError(
        `服务返回格式异常（HTTP ${response.status}）`,
        response.status,
        response.status,
      );
    }

    if (!response.ok || payload.code !== 0) {
      throw new ApiError(
        payload.message || `请求失败（HTTP ${response.status}）`,
        payload.code ?? response.status,
        response.status,
      );
    }

    return payload.data;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    if (error instanceof DOMException && error.name === "AbortError") {
      // 调用方主动取消的请求，原样抛出，不当作错误提示
      if (signal?.aborted) throw error;
      throw new ApiError("请求超时，请检查后端服务是否已启动", 408);
    }

    throw new ApiError("无法连接后端服务，请检查网络或 NEXT_PUBLIC_API_BASE_URL 配置", 0);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onExternalAbort);
  }
}

/** 轻量 HTTP 客户端：只负责协议层（URL、鉴权头、超时、统一响应体解包） */
export const http = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>("GET", path, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>("POST", path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>("PUT", path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>("PATCH", path, { ...options, body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>("DELETE", path, options),
};

/** 将任意异常转成适合展示给用户的文案 */
export function getErrorMessage(error: unknown, fallback = "操作失败，请稍后重试"): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
