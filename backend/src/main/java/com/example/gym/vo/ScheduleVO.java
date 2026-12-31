package com.example.gym.vo;

import com.example.gym.entity.Schedule;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class ScheduleVO {

    private Long id;
    private Long courseId;
    private String courseName;
    private String courseType;
    private Long coachId;
    private String coachName;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String venue;
    private Integer capacity;
    /** 已占用名额（不含已取消预约） */
    private long bookedCount;

    public static ScheduleVO from(Schedule schedule, long bookedCount) {
        ScheduleVO vo = new ScheduleVO();
        vo.setId(schedule.getId());
        vo.setCourseId(schedule.getCourse().getId());
        vo.setCourseName(schedule.getCourse().getName());
        vo.setCourseType(schedule.getCourse().getType());
        vo.setCoachId(schedule.getCoach().getId());
        vo.setCoachName(schedule.getCoach().getName());
        vo.setStartTime(schedule.getStartTime());
        vo.setEndTime(schedule.getEndTime());
        vo.setVenue(schedule.getVenue());
        vo.setCapacity(schedule.getCapacity());
        vo.setBookedCount(bookedCount);
        return vo;
    }
}
