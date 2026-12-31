package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.common.PageVO;
import com.example.gym.dto.CourseSaveDTO;
import com.example.gym.entity.Coach;
import com.example.gym.entity.Course;
import com.example.gym.repository.CoachRepository;
import com.example.gym.repository.CourseRepository;
import com.example.gym.repository.MemberCourseRepository;
import com.example.gym.vo.CourseVO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final CoachRepository coachRepository;
    private final MemberCourseRepository memberCourseRepository;

    @Transactional
    public CourseVO create(CourseSaveDTO dto) {
        Coach coach = getCoach(dto.getCoachId());
        Course course = new Course();
        applyFields(course, dto, coach);
        return CourseVO.from(courseRepository.save(course));
    }

    @Transactional
    public CourseVO update(Long id, CourseSaveDTO dto) {
        Course course = getEntity(id);
        Coach coach = getCoach(dto.getCoachId());
        applyFields(course, dto, coach);
        return CourseVO.from(courseRepository.save(course));
    }

    @Transactional
    public void delete(Long id) {
        Course course = getEntity(id);
        memberCourseRepository.deleteByCourse_Id(id);
        courseRepository.delete(course);
    }

    @Transactional(readOnly = true)
    public CourseVO getById(Long id) {
        return CourseVO.from(getEntity(id));
    }

    @Transactional(readOnly = true)
    public PageVO<CourseVO> page(String name, Long coachId, Pageable pageable) {
        Page<Course> page;
        if (name != null && !name.isBlank()) {
            page = courseRepository.findByNameContaining(name, pageable);
        } else if (coachId != null) {
            page = courseRepository.findByCoach_Id(coachId, pageable);
        } else {
            page = courseRepository.findAll(pageable);
        }
        return PageVO.of(page, CourseVO::from);
    }

    private Coach getCoach(Long coachId) {
        return coachRepository.findById(coachId)
                .orElseThrow(() -> new BizException(404, "教练不存在"));
    }

    private Course getEntity(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "课程不存在"));
    }

    private void applyFields(Course course, CourseSaveDTO dto, Coach coach) {
        course.setName(dto.getName());
        course.setCoach(coach);
        course.setStartTime(dto.getStartTime());
        course.setDuration(dto.getDuration());
        course.setCapacity(dto.getCapacity());
    }
}
