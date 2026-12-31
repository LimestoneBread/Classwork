package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.common.PageUtils;
import com.example.gym.common.PageVO;
import com.example.gym.dto.BookingCreateDTO;
import com.example.gym.dto.BookingUpdateDTO;
import com.example.gym.entity.Booking;
import com.example.gym.entity.Member;
import com.example.gym.entity.Schedule;
import com.example.gym.repository.BookingRepository;
import com.example.gym.repository.MemberRepository;
import com.example.gym.repository.ScheduleRepository;
import com.example.gym.vo.BookingVO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final MemberRepository memberRepository;
    private final ScheduleRepository scheduleRepository;

    @Transactional
    public BookingVO create(BookingCreateDTO dto) {
        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new BizException(404, "会员不存在"));
        if (!"ACTIVE".equals(member.getStatus())) {
            throw new BizException(409, "会员状态异常（非正常状态），无法预约课程");
        }
        Schedule schedule = scheduleRepository.findById(dto.getScheduleId())
                .orElseThrow(() -> new BizException(404, "排期不存在"));

        Optional<Booking> existing = bookingRepository.findByMember_IdAndSchedule_Id(member.getId(), schedule.getId());
        if (existing.isPresent() && !"CANCELLED".equals(existing.get().getStatus())) {
            throw new BizException(409, "该会员已预约此排期");
        }
        ensureCapacity(schedule);

        Booking booking = existing.orElseGet(Booking::new);
        booking.setMember(member);
        booking.setSchedule(schedule);
        booking.setBookingTime(LocalDateTime.now());
        booking.setStatus("BOOKED");
        return BookingVO.from(bookingRepository.save(booking));
    }

    @Transactional
    public BookingVO updateStatus(Long id, BookingUpdateDTO dto) {
        Booking booking = getEntity(id);
        if ("BOOKED".equals(dto.getStatus()) && !"BOOKED".equals(booking.getStatus())) {
            ensureCapacity(booking.getSchedule());
        }
        booking.setStatus(dto.getStatus());
        return BookingVO.from(bookingRepository.save(booking));
    }

    @Transactional
    public void delete(Long id) {
        Booking booking = getEntity(id);
        bookingRepository.delete(booking);
    }

    @Transactional(readOnly = true)
    public BookingVO getById(Long id) {
        return BookingVO.from(getEntity(id));
    }

    @Transactional(readOnly = true)
    public PageVO<BookingVO> page(Long memberId, Long scheduleId, String status, int page, int size) {
        Pageable pageable = PageUtils.of(page, size, "id");
        Page<Booking> result;
        if (memberId != null) {
            result = bookingRepository.findByMember_Id(memberId, pageable);
        } else if (scheduleId != null) {
            result = bookingRepository.findBySchedule_Id(scheduleId, pageable);
        } else if (status != null && !status.isBlank()) {
            result = bookingRepository.findByStatus(status.trim(), pageable);
        } else {
            result = bookingRepository.findAll(pageable);
        }
        return PageVO.of(result, BookingVO::from);
    }

    private void ensureCapacity(Schedule schedule) {
        long activeCount = bookingRepository.countBySchedule_IdAndStatusNot(schedule.getId(), "CANCELLED");
        if (activeCount >= schedule.getCapacity()) {
            throw new BizException(409, "该排期名额已满");
        }
    }

    private Booking getEntity(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "预约记录不存在"));
    }
}
