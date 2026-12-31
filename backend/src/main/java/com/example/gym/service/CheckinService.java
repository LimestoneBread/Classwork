package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.common.PageUtils;
import com.example.gym.common.PageVO;
import com.example.gym.dto.CheckinCreateDTO;
import com.example.gym.entity.Checkin;
import com.example.gym.entity.Member;
import com.example.gym.entity.MemberCard;
import com.example.gym.repository.CheckinRepository;
import com.example.gym.repository.MemberCardRepository;
import com.example.gym.repository.MemberRepository;
import com.example.gym.vo.CheckinVO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class CheckinService {

    private final CheckinRepository checkinRepository;
    private final MemberRepository memberRepository;
    private final MemberCardRepository memberCardRepository;

    @Transactional
    public CheckinVO create(CheckinCreateDTO dto) {
        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new BizException(404, "会员不存在"));
        MemberCard card = memberCardRepository.findById(dto.getCardId())
                .orElseThrow(() -> new BizException(404, "会员卡不存在"));
        if (!card.getMember().getId().equals(member.getId())) {
            throw new BizException(400, "所选会员卡不属于该会员");
        }
        if (!"ACTIVE".equals(card.getStatus())) {
            throw new BizException(409, "会员卡状态异常（非有效状态），无法签到");
        }
        Checkin checkin = new Checkin();
        checkin.setMember(member);
        checkin.setCard(card);
        checkin.setCheckinTime(dto.getCheckinTime() != null ? dto.getCheckinTime() : LocalDateTime.now());
        return CheckinVO.from(checkinRepository.save(checkin));
    }

    @Transactional
    public CheckinVO checkout(Long id) {
        Checkin checkin = checkinRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "签到记录不存在"));
        if (checkin.getCheckoutTime() != null) {
            throw new BizException(409, "该记录已签退");
        }
        checkin.setCheckoutTime(LocalDateTime.now());
        return CheckinVO.from(checkinRepository.save(checkin));
    }

    @Transactional
    public void delete(Long id) {
        Checkin checkin = checkinRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "签到记录不存在"));
        checkinRepository.delete(checkin);
    }

    @Transactional(readOnly = true)
    public CheckinVO getById(Long id) {
        Checkin checkin = checkinRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "签到记录不存在"));
        return CheckinVO.from(checkin);
    }

    @Transactional(readOnly = true)
    public PageVO<CheckinVO> page(Long memberId, Long cardId, int page, int size) {
        Pageable pageable = PageUtils.of(page, size, "id");
        Page<Checkin> result;
        if (memberId != null) {
            result = checkinRepository.findByMember_Id(memberId, pageable);
        } else if (cardId != null) {
            result = checkinRepository.findByCard_Id(cardId, pageable);
        } else {
            result = checkinRepository.findAll(pageable);
        }
        return PageVO.of(result, CheckinVO::from);
    }
}
