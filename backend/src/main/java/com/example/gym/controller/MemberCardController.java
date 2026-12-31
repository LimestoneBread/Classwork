package com.example.gym.controller;

import com.example.gym.common.PageVO;
import com.example.gym.common.Result;
import com.example.gym.dto.MemberCardCreateDTO;
import com.example.gym.dto.MemberCardUpdateDTO;
import com.example.gym.service.MemberCardService;
import com.example.gym.vo.MemberCardVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cards")
@RequiredArgsConstructor
public class MemberCardController {

    private final MemberCardService memberCardService;

    @PostMapping
    public Result<MemberCardVO> create(@Valid @RequestBody MemberCardCreateDTO dto) {
        return Result.success(memberCardService.create(dto));
    }

    @PutMapping("/{id}")
    public Result<MemberCardVO> update(@PathVariable Long id, @Valid @RequestBody MemberCardUpdateDTO dto) {
        return Result.success(memberCardService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        memberCardService.delete(id);
        return Result.success();
    }

    @GetMapping("/{id}")
    public Result<MemberCardVO> getById(@PathVariable Long id) {
        return Result.success(memberCardService.getById(id));
    }

    @GetMapping
    public Result<PageVO<MemberCardVO>> page(
            @RequestParam(required = false) String cardNo,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long memberId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return Result.success(memberCardService.page(cardNo, status, memberId, page, size));
    }
}
