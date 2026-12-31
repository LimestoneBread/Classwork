package com.example.gym.vo;

import com.example.gym.entity.Course;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class CourseVO {

    private Long id;
    private String name;
    private Long coachId;
    private String coachName;
    private LocalDateTime startTime;
    private Integer duration;
    private Integer capacity;

    public static CourseVO from(Course course) {
        CourseVO vo = new CourseVO();
        vo.setId(course.getId());
        vo.setName(course.getName());
        vo.setCoachId(course.getCoach().getId());
        vo.setCoachName(course.getCoach().getName());
        vo.setStartTime(course.getStartTime());
        vo.setDuration(course.getDuration());
        vo.setCapacity(course.getCapacity());
        return vo;
    }
}
