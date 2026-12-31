package com.example.gym.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CheckinCreateDTO {

    @NotNull(message = "会员ID不能为空")
    private Long memberId;

    @NotNull(message = "会员卡ID不能为空")
    private Long cardId;

    /** 签到时间，留空默认当前时间 */
    private LocalDateTime checkinTime;
}
