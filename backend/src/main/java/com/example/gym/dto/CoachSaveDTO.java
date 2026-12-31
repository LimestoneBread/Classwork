package com.example.gym.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CoachSaveDTO {

    @NotBlank(message = "姓名不能为空")
    @Size(max = 50, message = "姓名不能超过50个字符")
    private String name;

    @Pattern(regexp = "^$|^\\d{6,20}$", message = "手机号需为6-20位数字或留空")
    private String phone;

    @Size(max = 100, message = "专长不能超过100个字符")
    private String specialty;

    @NotNull(message = "课时费不能为空")
    @DecimalMin(value = "0.00", message = "课时费不能为负数")
    private BigDecimal hourlyFee;

    @Pattern(regexp = "ACTIVE|INACTIVE", message = "教练状态仅支持 ACTIVE / INACTIVE")
    private String status;
}
