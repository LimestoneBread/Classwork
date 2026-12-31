package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.common.PageUtils;
import com.example.gym.common.PageVO;
import com.example.gym.dto.PaymentSaveDTO;
import com.example.gym.entity.Member;
import com.example.gym.entity.MemberCard;
import com.example.gym.entity.Payment;
import com.example.gym.repository.MemberCardRepository;
import com.example.gym.repository.MemberRepository;
import com.example.gym.repository.PaymentRepository;
import com.example.gym.vo.PaymentVO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final MemberRepository memberRepository;
    private final MemberCardRepository memberCardRepository;

    @Transactional
    public PaymentVO create(PaymentSaveDTO dto) {
        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new BizException(404, "会员不存在"));
        MemberCard card = memberCardRepository.findById(dto.getCardId())
                .orElseThrow(() -> new BizException(404, "会员卡不存在"));
        if (!card.getMember().getId().equals(member.getId())) {
            throw new BizException(400, "所选会员卡不属于该会员");
        }
        Payment payment = new Payment();
        payment.setMember(member);
        payment.setCard(card);
        payment.setPayMethod(dto.getPayMethod() != null && !dto.getPayMethod().isBlank() ? dto.getPayMethod() : "CASH");
        payment.setAmount(dto.getAmount());
        payment.setPayTime(dto.getPayTime() != null ? dto.getPayTime() : LocalDateTime.now());
        return PaymentVO.from(paymentRepository.save(payment));
    }

    @Transactional
    public void delete(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "支付记录不存在"));
        paymentRepository.delete(payment);
    }

    @Transactional(readOnly = true)
    public PaymentVO getById(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "支付记录不存在"));
        return PaymentVO.from(payment);
    }

    @Transactional(readOnly = true)
    public PageVO<PaymentVO> page(Long memberId, Long cardId, int page, int size) {
        Pageable pageable = PageUtils.of(page, size, "id");
        Page<Payment> result;
        if (memberId != null) {
            result = paymentRepository.findByMember_Id(memberId, pageable);
        } else if (cardId != null) {
            result = paymentRepository.findByCard_Id(cardId, pageable);
        } else {
            result = paymentRepository.findAll(pageable);
        }
        return PageVO.of(result, PaymentVO::from);
    }
}
