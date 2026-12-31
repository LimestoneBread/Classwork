package com.example.gym.controller;

import com.example.gym.common.Result;
import com.example.gym.dto.EnrollDTO;
import com.example.gym.service.EnrollmentService;
import com.example.gym.vo.CourseVO;
import com.example.gym.vo.EnrollmentVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    @PostMapping("/enrollments")
    public Result<EnrollmentVO> enroll(@Valid @RequestBody EnrollDTO dto) {
        return Result.success(enrollmentService.enroll(dto));
    }

    @DeleteMapping("/enrollments/{id}")
    public Result<Void> cancel(@PathVariable Long id) {
        enrollmentService.cancel(id);
        return Result.success();
    }

    @GetMapping("/members/{memberId}/courses")
    public Result<List<CourseVO>> findCoursesByMember(@PathVariable Long memberId) {
        return Result.success(enrollmentService.findCoursesByMember(memberId));
    }
}
