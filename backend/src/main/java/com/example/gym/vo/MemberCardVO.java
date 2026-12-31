package com.example.gym.vo;

import com.example.gym.entity.MemberCard;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
public class MemberCardVO {

    private Long id;
    private String cardNo;
    private Long memberId;
    private String memberName;
    private Long planId;
    private String planName;
    private String status;
    private Integer remainingCount;
    private LocalDate startDate;
    private LocalDate expireDate;

    public static MemberCardVO from(MemberCard card) {
        MemberCardVO vo = new MemberCardVO();
        vo.setId(card.getId());
        vo.setCardNo(card.getCardNo());
        vo.setMemberId(card.getMember().getId());
        vo.setMemberName(card.getMember().getName());
        vo.setPlanId(card.getPlan().getId());
        vo.setPlanName(card.getPlan().getName());
        vo.setStatus(card.getStatus());
        vo.setRemainingCount(card.getRemainingCount());
        vo.setStartDate(card.getStartDate());
        vo.setExpireDate(card.getExpireDate());
        return vo;
    }
}
