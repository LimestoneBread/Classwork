package com.example.gym.controller;

import com.example.gym.common.PageVO;
import com.example.gym.common.Result;
import com.example.gym.dto.ScheduleSaveDTO;
import com.example.gym.service.ScheduleService;
import com.example.gym.vo.ScheduleVO;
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
@RequestMapping("/api/schedules")
@RequiredArgsConstructor
public class ScheduleController {

    private final ScheduleService scheduleService;

    @PostMapping
    public Result<ScheduleVO> create(@Valid @RequestBody ScheduleSaveDTO dto) {
        return Result.success(scheduleService.create(dto));
    }

    @PutMapping("/{id}")
    public Result<ScheduleVO> update(@PathVariable Long id, @Valid @RequestBody ScheduleSaveDTO dto) {
        return Result.success(scheduleService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        scheduleService.delete(id);
        return Result.success();
    }

    @GetMapping("/{id}")
    public Result<ScheduleVO> getById(@PathVariable Long id) {
        return Result.success(scheduleService.getById(id));
    }

    @GetMapping
    public Result<PageVO<ScheduleVO>> page(
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) Long coachId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return Result.success(scheduleService.page(courseId, coachId, page, size));
    }
}
