package com.example.gym.controller;

import com.example.gym.common.PageVO;
import com.example.gym.common.Result;
import com.example.gym.dto.MemberSaveDTO;
import com.example.gym.service.MemberService;
import com.example.gym.vo.MemberVO;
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
@RequestMapping("/api/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    @PostMapping
    public Result<MemberVO> create(@Valid @RequestBody MemberSaveDTO dto) {
        return Result.success(memberService.create(dto));
    }

    @PutMapping("/{id}")
    public Result<MemberVO> update(@PathVariable Long id, @Valid @RequestBody MemberSaveDTO dto) {
        return Result.success(memberService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        memberService.delete(id);
        return Result.success();
    }

    @GetMapping("/{id}")
    public Result<MemberVO> getById(@PathVariable Long id) {
        return Result.success(memberService.getById(id));
    }

    @GetMapping
    public Result<PageVO<MemberVO>> page(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return Result.success(memberService.page(name, status, page, size));
    }
}
