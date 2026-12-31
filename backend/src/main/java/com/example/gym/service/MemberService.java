package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.common.PageUtils;
import com.example.gym.common.PageVO;
import com.example.gym.dto.MemberSaveDTO;
import com.example.gym.entity.Member;
import com.example.gym.repository.BookingRepository;
import com.example.gym.repository.CheckinRepository;
import com.example.gym.repository.MemberCardRepository;
import com.example.gym.repository.MemberRepository;
import com.example.gym.repository.PaymentRepository;
import com.example.gym.vo.MemberVO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository memberRepository;
    private final MemberCardRepository memberCardRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final CheckinRepository checkinRepository;

    @Transactional
    public MemberVO create(MemberSaveDTO dto) {
        String phone = dto.getPhone().trim();
        if (memberRepository.existsByPhone(phone)) {
            throw new BizException(409, "手机号已存在");
        }
        Member member = new Member();
        applyFields(member, dto);
        member.setPhone(phone);
        if (member.getStatus() == null || member.getStatus().isBlank()) {
            member.setStatus("ACTIVE");
        }
        return MemberVO.from(memberRepository.save(member));
    }

    @Transactional
    public MemberVO update(Long id, MemberSaveDTO dto) {
        Member member = getEntity(id);
        String phone = dto.getPhone().trim();
        if (!Objects.equals(member.getPhone(), phone) && memberRepository.existsByPhone(phone)) {
            throw new BizException(409, "手机号已存在");
        }
        applyFields(member, dto);
        member.setPhone(phone);
        if (member.getStatus() == null || member.getStatus().isBlank()) {
            member.setStatus("ACTIVE");
        }
        return MemberVO.from(memberRepository.save(member));
    }

    @Transactional
    public void delete(Long id) {
        Member member = getEntity(id);
        if (memberCardRepository.existsByMember_Id(id)
                || bookingRepository.existsByMember_Id(id)
                || paymentRepository.existsByMember_Id(id)
                || checkinRepository.existsByMember_Id(id)) {
            throw new BizException(409, "该会员存在会员卡、预约、支付或签到记录，无法删除");
        }
        memberRepository.delete(member);
    }

    @Transactional(readOnly = true)
    public MemberVO getById(Long id) {
        return MemberVO.from(getEntity(id));
    }

    @Transactional(readOnly = true)
    public PageVO<MemberVO> page(String name, String status, int page, int size) {
        Pageable pageable = PageUtils.of(page, size, "id");
        boolean hasName = name != null && !name.isBlank();
        boolean hasStatus = status != null && !status.isBlank();
        Page<Member> result;
        if (hasName && hasStatus) {
            result = memberRepository.findByNameContainingAndStatus(name.trim(), status.trim(), pageable);
        } else if (hasName) {
            result = memberRepository.findByNameContaining(name.trim(), pageable);
        } else if (hasStatus) {
            result = memberRepository.findByStatus(status.trim(), pageable);
        } else {
            result = memberRepository.findAll(pageable);
        }
        return PageVO.of(result, MemberVO::from);
    }

    private Member getEntity(Long id) {
        return memberRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "会员不存在"));
    }

    private void applyFields(Member member, MemberSaveDTO dto) {
        member.setName(dto.getName().trim());
        member.setGender(dto.getGender());
        if (dto.getStatus() != null && !dto.getStatus().isBlank()) {
            member.setStatus(dto.getStatus());
        }
    }
}
