package com.example.gym.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class PlanSaveDTO {

    @NotBlank(message = "套餐编码不能为空")
    @Size(max = 30, message = "套餐编码不能超过30个字符")
    private String planCode;

    @NotBlank(message = "套餐名称不能为空")
    @Size(max = 100, message = "套餐名称不能超过100个字符")
    private String name;

    @NotNull(message = "价格不能为空")
    @DecimalMin(value = "0.00", message = "价格不能为负数")
    private BigDecimal price;

    @NotNull(message = "有效天数不能为空")
    @Min(value = 1, message = "有效天数必须大于0")
    private Integer validDays;

    @Pattern(regexp = "ACTIVE|INACTIVE", message = "套餐状态仅支持 ACTIVE / INACTIVE")
    private String status;
}
