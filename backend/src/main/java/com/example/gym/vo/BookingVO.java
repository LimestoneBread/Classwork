package com.example.gym.vo;

import com.example.gym.entity.Booking;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class BookingVO {

    private Long id;
    private Long memberId;
    private String memberName;
    private String memberPhone;
    private Long scheduleId;
    private String courseName;
    private String coachName;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String venue;
    private LocalDateTime bookingTime;
    private String status;

    public static BookingVO from(Booking booking) {
        BookingVO vo = new BookingVO();
        vo.setId(booking.getId());
        vo.setMemberId(booking.getMember().getId());
        vo.setMemberName(booking.getMember().getName());
        vo.setMemberPhone(booking.getMember().getPhone());
        vo.setScheduleId(booking.getSchedule().getId());
        vo.setCourseName(booking.getSchedule().getCourse().getName());
        vo.setCoachName(booking.getSchedule().getCoach().getName());
        vo.setStartTime(booking.getSchedule().getStartTime());
        vo.setEndTime(booking.getSchedule().getEndTime());
        vo.setVenue(booking.getSchedule().getVenue());
        vo.setBookingTime(booking.getBookingTime());
        vo.setStatus(booking.getStatus());
        return vo;
    }
}
