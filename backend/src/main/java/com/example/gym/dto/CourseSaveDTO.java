package com.example.gym.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CourseSaveDTO {

    @NotBlank(message = "课程编码不能为空")
    @Size(max = 30, message = "课程编码不能超过30个字符")
    private String courseCode;

    @NotBlank(message = "课程名称不能为空")
    @Size(max = 100, message = "课程名称不能超过100个字符")
    private String name;

    @Size(max = 50, message = "课程类型不能超过50个字符")
    private String type;

    @NotNull(message = "课程时长不能为空")
    @Min(value = 1, message = "课程时长必须大于0分钟")
    private Integer duration;

    @NotNull(message = "课程价格不能为空")
    @DecimalMin(value = "0.00", message = "课程价格不能为负数")
    private BigDecimal price;
}
