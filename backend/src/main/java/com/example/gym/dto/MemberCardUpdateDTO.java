package com.example.gym.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

import java.time.LocalDate;

@Data
public class MemberCardUpdateDTO {

    @Pattern(regexp = "ACTIVE|EXPIRED|FROZEN|EXHAUSTED", message = "卡状态仅支持 ACTIVE / EXPIRED / FROZEN / EXHAUSTED")
    private String status;

    @Min(value = 0, message = "剩余次数不能为负数")
    private Integer remainingCount;

    private LocalDate startDate;

    private LocalDate expireDate;
}
