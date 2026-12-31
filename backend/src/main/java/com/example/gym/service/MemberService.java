package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.common.PageVO;
import com.example.gym.dto.MemberSaveDTO;
import com.example.gym.entity.Member;
import com.example.gym.repository.MemberCourseRepository;
import com.example.gym.repository.MemberRepository;
import com.example.gym.vo.MemberVO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository memberRepository;
    private final MemberCourseRepository memberCourseRepository;

    @Transactional
    public MemberVO create(MemberSaveDTO dto) {
        if (memberRepository.existsByPhone(dto.getPhone())) {
            throw new BizException(409, "手机号已存在");
        }
        Member member = new Member();
        applyFields(member, dto);
        member.setJoinDate(dto.getJoinDate() != null ? dto.getJoinDate() : LocalDate.now());
        return MemberVO.from(memberRepository.save(member));
    }

    @Transactional
    public MemberVO update(Long id, MemberSaveDTO dto) {
        Member member = getEntity(id);
        if (!Objects.equals(member.getPhone(), dto.getPhone())
                && memberRepository.existsByPhone(dto.getPhone())) {
            throw new BizException(409, "手机号已存在");
        }
        applyFields(member, dto);
        if (dto.getJoinDate() != null) {
            member.setJoinDate(dto.getJoinDate());
        }
        return MemberVO.from(memberRepository.save(member));
    }

    @Transactional
    public void delete(Long id) {
        Member member = getEntity(id);
        memberCourseRepository.deleteByMember_Id(id);
        memberRepository.delete(member);
    }

    @Transactional(readOnly = true)
    public MemberVO getById(Long id) {
        return MemberVO.from(getEntity(id));
    }

    @Transactional(readOnly = true)
    public PageVO<MemberVO> page(String name, Pageable pageable) {
        Page<Member> page = (name == null || name.isBlank())
                ? memberRepository.findAll(pageable)
                : memberRepository.findByNameContaining(name, pageable);
        return PageVO.of(page, MemberVO::from);
    }

    private Member getEntity(Long id) {
        return memberRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "会员不存在"));
    }

    private void applyFields(Member member, MemberSaveDTO dto) {
        member.setName(dto.getName());
        member.setPhone(dto.getPhone());
        member.setGender(dto.getGender());
        member.setAge(dto.getAge());
    }
}
