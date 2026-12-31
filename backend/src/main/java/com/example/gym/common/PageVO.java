package com.example.gym.common;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.domain.Page;

import java.util.List;
import java.util.function.Function;

@Getter
@Setter
@NoArgsConstructor
public class PageVO<T> {

    private List<T> list;
    private long total;
    private int page;
    private int size;

    public static <E, T> PageVO<T> of(Page<E> source, Function<E, T> mapper) {
        PageVO<T> vo = new PageVO<>();
        vo.setList(source.getContent().stream().map(mapper).toList());
        vo.setTotal(source.getTotalElements());
        vo.setPage(source.getNumber());
        vo.setSize(source.getSize());
        return vo;
    }
}
