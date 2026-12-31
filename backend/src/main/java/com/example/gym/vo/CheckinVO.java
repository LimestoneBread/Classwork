package com.example.gym.vo;

import com.example.gym.entity.Checkin;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class CheckinVO {

    private Long id;
    private Long memberId;
    private String memberName;
    private Long cardId;
    private String cardNo;
    private LocalDateTime checkinTime;
    private LocalDateTime checkoutTime;

    public static CheckinVO from(Checkin checkin) {
        CheckinVO vo = new CheckinVO();
        vo.setId(checkin.getId());
        vo.setMemberId(checkin.getMember().getId());
        vo.setMemberName(checkin.getMember().getName());
        vo.setCardId(checkin.getCard().getId());
        vo.setCardNo(checkin.getCard().getCardNo());
        vo.setCheckinTime(checkin.getCheckinTime());
        vo.setCheckoutTime(checkin.getCheckoutTime());
        return vo;
    }
}
