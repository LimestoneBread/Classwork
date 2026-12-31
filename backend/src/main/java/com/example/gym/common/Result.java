package com.example.gym.common;

import lombok.Data;

/**
 * 统一响应体。
 * 成功：{ code: 0, message: "ok", data: ... }
 * 失败：{ code: 非0错误码, message: "错误描述", data: null }
 */
@Data
public class Result<T> {

    private int code;
    private String message;
    private T data;

    public static <T> Result<T> success(T data) {
        Result<T> result = new Result<>();
        result.setCode(0);
        result.setMessage("ok");
        result.setData(data);
        return result;
    }

    public static <T> Result<T> success() {
        return success(null);
    }

    public static <T> Result<T> error(int code, String message) {
        Result<T> result = new Result<>();
        result.setCode(code);
        result.setMessage(message);
        return result;
    }
}
