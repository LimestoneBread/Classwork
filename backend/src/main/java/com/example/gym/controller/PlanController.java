package com.example.gym.controller;

import com.example.gym.common.PageVO;
import com.example.gym.common.Result;
import com.example.gym.dto.PlanSaveDTO;
import com.example.gym.service.PlanService;
import com.example.gym.vo.PlanVO;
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
@RequestMapping("/api/plans")
@RequiredArgsConstructor
public class PlanController {

    private final PlanService planService;

    @PostMapping
    public Result<PlanVO> create(@Valid @RequestBody PlanSaveDTO dto) {
        return Result.success(planService.create(dto));
    }

    @PutMapping("/{id}")
    public Result<PlanVO> update(@PathVariable Long id, @Valid @RequestBody PlanSaveDTO dto) {
        return Result.success(planService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        planService.delete(id);
        return Result.success();
    }

    @GetMapping("/{id}")
    public Result<PlanVO> getById(@PathVariable Long id) {
        return Result.success(planService.getById(id));
    }

    @GetMapping
    public Result<PageVO<PlanVO>> page(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return Result.success(planService.page(name, status, page, size));
    }
}
