package com.example.gym.common;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

/**
 * 分页参数工具：对外 page 从 1 开始，内部转换为 Spring Data 的 0 基页码。
 */
public final class PageUtils {

    private PageUtils() {
    }

    public static Pageable of(int page, int size, String sortProperty) {
        int pageIndex = Math.max(page, 1) - 1;
        int pageSize = Math.min(Math.max(size, 1), 500);
        return PageRequest.of(pageIndex, pageSize, Sort.by(Sort.Direction.DESC, sortProperty));
    }
}
