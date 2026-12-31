package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.common.PageUtils;
import com.example.gym.common.PageVO;
import com.example.gym.dto.CourseSaveDTO;
import com.example.gym.entity.Course;
import com.example.gym.repository.CourseRepository;
import com.example.gym.repository.ScheduleRepository;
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
    private final ScheduleRepository scheduleRepository;

    @Transactional
    public CourseVO create(CourseSaveDTO dto) {
        String code = dto.getCourseCode().trim();
        if (courseRepository.existsByCourseCode(code)) {
            throw new BizException(409, "课程编码已存在");
        }
        Course course = new Course();
        applyFields(course, dto);
        course.setCourseCode(code);
        return CourseVO.from(courseRepository.save(course));
    }

    @Transactional
    public CourseVO update(Long id, CourseSaveDTO dto) {
        Course course = getEntity(id);
        String code = dto.getCourseCode().trim();
        if (courseRepository.existsByCourseCodeAndIdNot(code, id)) {
            throw new BizException(409, "课程编码已存在");
        }
        applyFields(course, dto);
        course.setCourseCode(code);
        return CourseVO.from(courseRepository.save(course));
    }

    @Transactional
    public void delete(Long id) {
        Course course = getEntity(id);
        if (scheduleRepository.existsByCourse_Id(id)) {
            throw new BizException(409, "该课程已安排排期，请先删除对应排期");
        }
        courseRepository.delete(course);
    }

    @Transactional(readOnly = true)
    public CourseVO getById(Long id) {
        return CourseVO.from(getEntity(id));
    }

    @Transactional(readOnly = true)
    public PageVO<CourseVO> page(String name, String type, int page, int size) {
        Pageable pageable = PageUtils.of(page, size, "id");
        boolean hasName = name != null && !name.isBlank();
        boolean hasType = type != null && !type.isBlank();
        Page<Course> result;
        if (hasName && hasType) {
            result = courseRepository.findByNameContainingAndType(name.trim(), type.trim(), pageable);
        } else if (hasName) {
            result = courseRepository.findByNameContaining(name.trim(), pageable);
        } else if (hasType) {
            result = courseRepository.findByType(type.trim(), pageable);
        } else {
            result = courseRepository.findAll(pageable);
        }
        return PageVO.of(result, CourseVO::from);
    }

    private Course getEntity(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "课程不存在"));
    }

    private void applyFields(Course course, CourseSaveDTO dto) {
        course.setName(dto.getName().trim());
        course.setType(dto.getType());
        course.setDuration(dto.getDuration());
        course.setPrice(dto.getPrice());
    }
}
