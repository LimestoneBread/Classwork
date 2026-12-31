package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.common.PageVO;
import com.example.gym.dto.CoachSaveDTO;
import com.example.gym.entity.Coach;
import com.example.gym.repository.CoachRepository;
import com.example.gym.repository.CourseRepository;
import com.example.gym.vo.CoachVO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;

@Service
@RequiredArgsConstructor
public class CoachService {

    private final CoachRepository coachRepository;
    private final CourseRepository courseRepository;

    @Transactional
    public CoachVO create(CoachSaveDTO dto) {
        checkPhoneAvailable(null, dto.getPhone());
        Coach coach = new Coach();
        applyFields(coach, dto);
        return CoachVO.from(coachRepository.save(coach));
    }

    @Transactional
    public CoachVO update(Long id, CoachSaveDTO dto) {
        Coach coach = getEntity(id);
        checkPhoneAvailable(coach.getPhone(), dto.getPhone());
        applyFields(coach, dto);
        return CoachVO.from(coachRepository.save(coach));
    }

    @Transactional
    public void delete(Long id) {
        Coach coach = getEntity(id);
        if (courseRepository.existsByCoach_Id(id)) {
            throw new BizException(409, "该教练名下还有课程，请先删除课程");
        }
        coachRepository.delete(coach);
    }

    @Transactional(readOnly = true)
    public CoachVO getById(Long id) {
        return CoachVO.from(getEntity(id));
    }

    @Transactional(readOnly = true)
    public PageVO<CoachVO> page(String name, Pageable pageable) {
        Page<Coach> page = (name == null || name.isBlank())
                ? coachRepository.findAll(pageable)
                : coachRepository.findByNameContaining(name, pageable);
        return PageVO.of(page, CoachVO::from);
    }

    private void checkPhoneAvailable(String oldPhone, String newPhone) {
        if (newPhone != null && !newPhone.isBlank()
                && !Objects.equals(oldPhone, newPhone)
                && coachRepository.existsByPhone(newPhone)) {
            throw new BizException(409, "手机号已存在");
        }
    }

    private Coach getEntity(Long id) {
        return coachRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "教练不存在"));
    }

    private void applyFields(Coach coach, CoachSaveDTO dto) {
        coach.setName(dto.getName());
        coach.setPhone(dto.getPhone());
        coach.setSpecialty(dto.getSpecialty());
    }
}
