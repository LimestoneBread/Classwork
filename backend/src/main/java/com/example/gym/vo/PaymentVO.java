package com.example.gym.vo;

import com.example.gym.entity.Payment;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class PaymentVO {

    private Long id;
    private Long memberId;
    private String memberName;
    private Long cardId;
    private String cardNo;
    private String payMethod;
    private BigDecimal amount;
    private LocalDateTime payTime;

    public static PaymentVO from(Payment payment) {
        PaymentVO vo = new PaymentVO();
        vo.setId(payment.getId());
        vo.setMemberId(payment.getMember().getId());
        vo.setMemberName(payment.getMember().getName());
        vo.setCardId(payment.getCard().getId());
        vo.setCardNo(payment.getCard().getCardNo());
        vo.setPayMethod(payment.getPayMethod());
        vo.setAmount(payment.getAmount());
        vo.setPayTime(payment.getPayTime());
        return vo;
    }
}
