package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.common.PageUtils;
import com.example.gym.common.PageVO;
import com.example.gym.dto.ScheduleSaveDTO;
import com.example.gym.entity.Coach;
import com.example.gym.entity.Course;
import com.example.gym.entity.Schedule;
import com.example.gym.repository.BookingRepository;
import com.example.gym.repository.CoachRepository;
import com.example.gym.repository.CourseRepository;
import com.example.gym.repository.ScheduleRepository;
import com.example.gym.vo.ScheduleVO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;
    private final CourseRepository courseRepository;
    private final CoachRepository coachRepository;
    private final BookingRepository bookingRepository;

    @Transactional
    public ScheduleVO create(ScheduleSaveDTO dto) {
        Course course = getCourse(dto.getCourseId());
        Coach coach = getCoach(dto.getCoachId());
        validateTime(dto);
        Schedule schedule = new Schedule();
        applyFields(schedule, dto, course, coach);
        Schedule saved = scheduleRepository.save(schedule);
        return ScheduleVO.from(saved, 0L);
    }

    @Transactional
    public ScheduleVO update(Long id, ScheduleSaveDTO dto) {
        Schedule schedule = getEntity(id);
        Course course = getCourse(dto.getCourseId());
        Coach coach = getCoach(dto.getCoachId());
        validateTime(dto);
        long booked = bookingRepository.countBySchedule_IdAndStatusNot(id, "CANCELLED");
        if (dto.getCapacity() < booked) {
            throw new BizException(400, "容量不能小于已预约人数（" + booked + "）");
        }
        applyFields(schedule, dto, course, coach);
        Schedule saved = scheduleRepository.save(schedule);
        return ScheduleVO.from(saved, booked);
    }

    @Transactional
    public void delete(Long id) {
        Schedule schedule = getEntity(id);
        if (bookingRepository.existsBySchedule_Id(id)) {
            throw new BizException(409, "该排期存在预约记录，无法删除");
        }
        scheduleRepository.delete(schedule);
    }

    @Transactional(readOnly = true)
    public ScheduleVO getById(Long id) {
        Schedule schedule = getEntity(id);
        return toVO(schedule);
    }

    @Transactional(readOnly = true)
    public PageVO<ScheduleVO> page(Long courseId, Long coachId, int page, int size) {
        Pageable pageable = PageUtils.of(page, size, "id");
        Page<Schedule> result;
        if (courseId != null) {
            result = scheduleRepository.findByCourse_Id(courseId, pageable);
        } else if (coachId != null) {
            result = scheduleRepository.findByCoach_Id(coachId, pageable);
        } else {
            result = scheduleRepository.findAll(pageable);
        }
        return PageVO.of(result, this::toVO);
    }

    private ScheduleVO toVO(Schedule schedule) {
        long booked = bookingRepository.countBySchedule_IdAndStatusNot(schedule.getId(), "CANCELLED");
        return ScheduleVO.from(schedule, booked);
    }

    private void validateTime(ScheduleSaveDTO dto) {
        if (!dto.getEndTime().isAfter(dto.getStartTime())) {
            throw new BizException(400, "结束时间必须晚于开始时间");
        }
    }

    private Course getCourse(Long courseId) {
        return courseRepository.findById(courseId)
                .orElseThrow(() -> new BizException(404, "课程不存在"));
    }

    private Coach getCoach(Long coachId) {
        return coachRepository.findById(coachId)
                .orElseThrow(() -> new BizException(404, "教练不存在"));
    }

    private Schedule getEntity(Long id) {
        return scheduleRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "排期不存在"));
    }

    private void applyFields(Schedule schedule, ScheduleSaveDTO dto, Course course, Coach coach) {
        schedule.setCourse(course);
        schedule.setCoach(coach);
        schedule.setStartTime(dto.getStartTime());
        schedule.setEndTime(dto.getEndTime());
        schedule.setVenue(dto.getVenue());
        schedule.setCapacity(dto.getCapacity());
    }
}
