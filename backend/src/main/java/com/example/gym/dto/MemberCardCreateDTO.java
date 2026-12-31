package com.example.gym.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

/**
 * 开卡（开通 / 发放会员卡）入参。
 */
@Data
public class MemberCardCreateDTO {

    @NotNull(message = "会员ID不能为空")
    private Long memberId;

    @NotNull(message = "套餐ID不能为空")
    private Long planId;

    /** 卡号可留空，由后端自动生成 */
    @Size(max = 30, message = "卡号不能超过30个字符")
    private String cardNo;

    @Min(value = 0, message = "剩余次数不能为负数")
    private Integer remainingCount;

    /** 生效日期，留空默认当天 */
    private LocalDate startDate;

    /** 到期日期，留空按 生效日期 + 套餐有效天数 计算 */
    private LocalDate expireDate;
}
