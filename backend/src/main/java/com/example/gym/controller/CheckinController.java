package com.example.gym.controller;

import com.example.gym.common.PageVO;
import com.example.gym.common.Result;
import com.example.gym.dto.CheckinCreateDTO;
import com.example.gym.service.CheckinService;
import com.example.gym.vo.CheckinVO;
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
@RequestMapping("/api/checkins")
@RequiredArgsConstructor
public class CheckinController {

    private final CheckinService checkinService;

    @PostMapping
    public Result<CheckinVO> create(@Valid @RequestBody CheckinCreateDTO dto) {
        return Result.success(checkinService.create(dto));
    }

    @PutMapping("/{id}/checkout")
    public Result<CheckinVO> checkout(@PathVariable Long id) {
        return Result.success(checkinService.checkout(id));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        checkinService.delete(id);
        return Result.success();
    }

    @GetMapping("/{id}")
    public Result<CheckinVO> getById(@PathVariable Long id) {
        return Result.success(checkinService.getById(id));
    }

    @GetMapping
    public Result<PageVO<CheckinVO>> page(
            @RequestParam(required = false) Long memberId,
            @RequestParam(required = false) Long cardId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return Result.success(checkinService.page(memberId, cardId, page, size));
    }
}
