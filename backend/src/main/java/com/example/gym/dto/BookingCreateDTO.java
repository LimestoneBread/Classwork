package com.example.gym.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BookingCreateDTO {

    @NotNull(message = "会员ID不能为空")
    private Long memberId;

    @NotNull(message = "排期ID不能为空")
    private Long scheduleId;
}
