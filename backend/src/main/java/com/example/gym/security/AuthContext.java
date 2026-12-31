package com.example.gym.security;

/**
 * 当前请求的登录用户上下文（由 AuthInterceptor 写入，请求结束后清理）。
 */
public final class AuthContext {

    private static final ThreadLocal<JwtUtil.JwtPayload> HOLDER = new ThreadLocal<>();

    private AuthContext() {
    }

    public static void set(JwtUtil.JwtPayload payload) {
        HOLDER.set(payload);
    }

    public static JwtUtil.JwtPayload get() {
        return HOLDER.get();
    }

    public static Long userId() {
        JwtUtil.JwtPayload payload = HOLDER.get();
        return payload == null ? null : payload.userId();
    }

    public static void clear() {
        HOLDER.remove();
    }
}
