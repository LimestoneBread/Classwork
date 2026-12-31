package com.example.gym.controller;

import com.example.gym.common.PageVO;
import com.example.gym.common.Result;
import com.example.gym.dto.CoachSaveDTO;
import com.example.gym.service.CoachService;
import com.example.gym.vo.CoachVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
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
@RequestMapping("/api/coaches")
@RequiredArgsConstructor
public class CoachController {

    private final CoachService coachService;

    @PostMapping
    public Result<CoachVO> create(@Valid @RequestBody CoachSaveDTO dto) {
        return Result.success(coachService.create(dto));
    }

    @PutMapping("/{id}")
    public Result<CoachVO> update(@PathVariable Long id, @Valid @RequestBody CoachSaveDTO dto) {
        return Result.success(coachService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        coachService.delete(id);
        return Result.success();
    }

    @GetMapping("/{id}")
    public Result<CoachVO> getById(@PathVariable Long id) {
        return Result.success(coachService.getById(id));
    }

    @GetMapping
    public Result<PageVO<CoachVO>> page(
            @RequestParam(required = false) String name,
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return Result.success(coachService.page(name, pageable));
    }
}
