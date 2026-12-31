package com.example.gym.service;

import com.example.gym.repository.BookingRepository;
import com.example.gym.repository.CheckinRepository;
import com.example.gym.repository.CoachRepository;
import com.example.gym.repository.CourseRepository;
import com.example.gym.repository.MemberCardRepository;
import com.example.gym.repository.MemberRepository;
import com.example.gym.repository.PaymentRepository;
import com.example.gym.repository.ScheduleRepository;
import com.example.gym.vo.DashboardStatsVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final MemberRepository memberRepository;
    private final MemberCardRepository memberCardRepository;
    private final CoachRepository coachRepository;
    private final CourseRepository courseRepository;
    private final ScheduleRepository scheduleRepository;
    private final BookingRepository bookingRepository;
    private final CheckinRepository checkinRepository;
    private final PaymentRepository paymentRepository;

    @Transactional(readOnly = true)
    public DashboardStatsVO stats() {
        DashboardStatsVO vo = new DashboardStatsVO();
        vo.setMemberCount(memberRepository.count());
        vo.setCardCount(memberCardRepository.count());
        vo.setActiveCardCount(memberCardRepository.countByStatus("ACTIVE"));
        vo.setCoachCount(coachRepository.count());
        vo.setCourseCount(courseRepository.count());
        vo.setScheduleCount(scheduleRepository.count());
        vo.setActiveBookingCount(bookingRepository.countByStatus("BOOKED"));
        LocalDateTime start = LocalDate.now().atStartOfDay();
        vo.setTodayCheckinCount(checkinRepository
                .countByCheckinTimeGreaterThanEqualAndCheckinTimeLessThan(start, start.plusDays(1)));
        vo.setTotalRevenue(paymentRepository.sumAmount());
        return vo;
    }
}
