package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.dto.EnrollDTO;
import com.example.gym.entity.Course;
import com.example.gym.entity.Member;
import com.example.gym.entity.MemberCourse;
import com.example.gym.repository.CourseRepository;
import com.example.gym.repository.MemberCourseRepository;
import com.example.gym.repository.MemberRepository;
import com.example.gym.vo.CourseVO;
import com.example.gym.vo.EnrollmentVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EnrollmentService {

    private final MemberCourseRepository memberCourseRepository;
    private final MemberRepository memberRepository;
    private final CourseRepository courseRepository;

    @Transactional
    public EnrollmentVO enroll(EnrollDTO dto) {
        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new BizException(404, "会员不存在"));
        Course course = courseRepository.findById(dto.getCourseId())
                .orElseThrow(() -> new BizException(404, "课程不存在"));

        if (memberCourseRepository.existsByMember_IdAndCourse_Id(member.getId(), course.getId())) {
            throw new BizException(409, "该会员已报名此课程");
        }
        if (memberCourseRepository.countByCourse_Id(course.getId()) >= course.getCapacity()) {
            throw new BizException(409, "课程名额已满");
        }

        MemberCourse enrollment = new MemberCourse();
        enrollment.setMember(member);
        enrollment.setCourse(course);
        return EnrollmentVO.from(memberCourseRepository.save(enrollment));
    }

    @Transactional
    public void cancel(Long id) {
        MemberCourse enrollment = memberCourseRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "报名记录不存在"));
        memberCourseRepository.delete(enrollment);
    }

    @Transactional(readOnly = true)
    public List<CourseVO> findCoursesByMember(Long memberId) {
        if (!memberRepository.existsById(memberId)) {
            throw new BizException(404, "会员不存在");
        }
        return memberCourseRepository.findAllByMember_IdOrderByCourse_StartTimeAsc(memberId)
                .stream()
                .map(enrollment -> CourseVO.from(enrollment.getCourse()))
                .toList();
    }
}
