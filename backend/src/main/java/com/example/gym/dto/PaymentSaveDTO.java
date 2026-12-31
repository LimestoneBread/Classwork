package com.example.gym.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class PaymentSaveDTO {

    @NotNull(message = "会员ID不能为空")
    private Long memberId;

    @NotNull(message = "会员卡ID不能为空")
    private Long cardId;

    @Pattern(regexp = "CASH|WECHAT|ALIPAY|CARD", message = "支付方式仅支持 CASH / WECHAT / ALIPAY / CARD")
    private String payMethod;

    @NotNull(message = "支付金额不能为空")
    @DecimalMin(value = "0.01", message = "支付金额必须大于0")
    private BigDecimal amount;

    /** 支付时间，留空默认当前时间 */
    private LocalDateTime payTime;
}
