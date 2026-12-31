package com.example.gym.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CourseSaveDTO {

    @NotBlank(message = "课程名称不能为空")
    @Size(max = 100, message = "课程名称不能超过100个字符")
    private String name;

    @NotNull(message = "教练ID不能为空")
    private Long coachId;

    @NotNull(message = "上课时间不能为空")
    private LocalDateTime startTime;

    @NotNull(message = "课程时长不能为空")
    @Min(value = 1, message = "课程时长必须大于0")
    private Integer duration;

    @NotNull(message = "课程容量不能为空")
    @Min(value = 1, message = "课程容量必须大于0")
    private Integer capacity;
}
