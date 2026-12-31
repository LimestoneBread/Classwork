package com.example.gym.vo;

import com.example.gym.entity.MemberCourse;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class EnrollmentVO {

    private Long id;
    private Long memberId;
    private String memberName;
    private Long courseId;
    private String courseName;
    private String coachName;
    private LocalDateTime startTime;
    private LocalDateTime enrollTime;

    public static EnrollmentVO from(MemberCourse enrollment) {
        EnrollmentVO vo = new EnrollmentVO();
        vo.setId(enrollment.getId());
        vo.setMemberId(enrollment.getMember().getId());
        vo.setMemberName(enrollment.getMember().getName());
        vo.setCourseId(enrollment.getCourse().getId());
        vo.setCourseName(enrollment.getCourse().getName());
        vo.setCoachName(enrollment.getCourse().getCoach().getName());
        vo.setStartTime(enrollment.getCourse().getStartTime());
        vo.setEnrollTime(enrollment.getEnrollTime());
        return vo;
    }
}
