package com.example.gym.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ScheduleSaveDTO {

    @NotNull(message = "课程ID不能为空")
    private Long courseId;

    @NotNull(message = "教练ID不能为空")
    private Long coachId;

    @NotNull(message = "开始时间不能为空")
    private LocalDateTime startTime;

    @NotNull(message = "结束时间不能为空")
    private LocalDateTime endTime;

    @Size(max = 100, message = "场地不能超过100个字符")
    private String venue;

    @NotNull(message = "容量不能为空")
    @Min(value = 1, message = "容量必须大于0")
    private Integer capacity;
}
