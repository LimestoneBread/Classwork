package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.common.PageUtils;
import com.example.gym.common.PageVO;
import com.example.gym.dto.MemberCardCreateDTO;
import com.example.gym.dto.MemberCardUpdateDTO;
import com.example.gym.entity.Member;
import com.example.gym.entity.MemberCard;
import com.example.gym.entity.Plan;
import com.example.gym.repository.CheckinRepository;
import com.example.gym.repository.MemberCardRepository;
import com.example.gym.repository.MemberRepository;
import com.example.gym.repository.PaymentRepository;
import com.example.gym.repository.PlanRepository;
import com.example.gym.vo.MemberCardVO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class MemberCardService {

    private static final DateTimeFormatter CARD_NO_TIME = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final MemberCardRepository memberCardRepository;
    private final MemberRepository memberRepository;
    private final PlanRepository planRepository;
    private final PaymentRepository paymentRepository;
    private final CheckinRepository checkinRepository;

    @Transactional
    public MemberCardVO create(MemberCardCreateDTO dto) {
        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new BizException(404, "会员不存在"));
        Plan plan = planRepository.findById(dto.getPlanId())
                .orElseThrow(() -> new BizException(404, "套餐不存在"));
        if (!"ACTIVE".equals(plan.getStatus())) {
            throw new BizException(409, "套餐已停售，无法开通会员卡");
        }

        String cardNo = dto.getCardNo() == null || dto.getCardNo().isBlank()
                ? generateCardNo()
                : dto.getCardNo().trim();
        if (memberCardRepository.existsByCardNo(cardNo)) {
            throw new BizException(409, "卡号已存在");
        }

        LocalDate startDate = dto.getStartDate() != null ? dto.getStartDate() : LocalDate.now();
        LocalDate expireDate = dto.getExpireDate() != null
                ? dto.getExpireDate()
                : startDate.plusDays(plan.getValidDays());
        if (expireDate.isBefore(startDate)) {
            throw new BizException(400, "到期日期不能早于生效日期");
        }

        MemberCard card = new MemberCard();
        card.setCardNo(cardNo);
        card.setMember(member);
        card.setPlan(plan);
        card.setStatus("ACTIVE");
        card.setRemainingCount(dto.getRemainingCount() != null ? dto.getRemainingCount() : 0);
        card.setStartDate(startDate);
        card.setExpireDate(expireDate);
        return MemberCardVO.from(memberCardRepository.save(card));
    }

    @Transactional
    public MemberCardVO update(Long id, MemberCardUpdateDTO dto) {
        MemberCard card = getEntity(id);
        if (dto.getStatus() != null && !dto.getStatus().isBlank()) {
            card.setStatus(dto.getStatus());
        }
        if (dto.getRemainingCount() != null) {
            card.setRemainingCount(dto.getRemainingCount());
        }
        LocalDate startDate = dto.getStartDate() != null ? dto.getStartDate() : card.getStartDate();
        LocalDate expireDate = dto.getExpireDate() != null ? dto.getExpireDate() : card.getExpireDate();
        if (expireDate.isBefore(startDate)) {
            throw new BizException(400, "到期日期不能早于生效日期");
        }
        card.setStartDate(startDate);
        card.setExpireDate(expireDate);
        return MemberCardVO.from(memberCardRepository.save(card));
    }

    @Transactional
    public void delete(Long id) {
        MemberCard card = getEntity(id);
        if (paymentRepository.existsByCard_Id(id) || checkinRepository.existsByCard_Id(id)) {
            throw new BizException(409, "该会员卡存在支付或签到记录，无法删除");
        }
        memberCardRepository.delete(card);
    }

    @Transactional(readOnly = true)
    public MemberCardVO getById(Long id) {
        return MemberCardVO.from(getEntity(id));
    }

    @Transactional(readOnly = true)
    public PageVO<MemberCardVO> page(String cardNo, String status, Long memberId, int page, int size) {
        Pageable pageable = PageUtils.of(page, size, "id");
        if (memberId != null) {
            return PageVO.of(memberCardRepository.findByMember_Id(memberId, pageable), MemberCardVO::from);
        }
        boolean hasCardNo = cardNo != null && !cardNo.isBlank();
        boolean hasStatus = status != null && !status.isBlank();
        Page<MemberCard> result;
        if (hasCardNo && hasStatus) {
            result = memberCardRepository.findByCardNoContainingAndStatus(cardNo.trim(), status.trim(), pageable);
        } else if (hasCardNo) {
            result = memberCardRepository.findByCardNoContaining(cardNo.trim(), pageable);
        } else if (hasStatus) {
            result = memberCardRepository.findByStatus(status.trim(), pageable);
        } else {
            result = memberCardRepository.findAll(pageable);
        }
        return PageVO.of(result, MemberCardVO::from);
    }

    private MemberCard getEntity(Long id) {
        return memberCardRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "会员卡不存在"));
    }

    private String generateCardNo() {
        String cardNo;
        do {
            cardNo = "C" + LocalDateTime.now().format(CARD_NO_TIME)
                    + String.format("%03d", ThreadLocalRandom.current().nextInt(1000));
        } while (memberCardRepository.existsByCardNo(cardNo));
        return cardNo;
    }
}
