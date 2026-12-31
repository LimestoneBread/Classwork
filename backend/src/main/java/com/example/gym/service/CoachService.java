package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.common.PageUtils;
import com.example.gym.common.PageVO;
import com.example.gym.dto.CoachSaveDTO;
import com.example.gym.entity.Coach;
import com.example.gym.repository.CoachRepository;
import com.example.gym.repository.ScheduleRepository;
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
    private final ScheduleRepository scheduleRepository;

    @Transactional
    public CoachVO create(CoachSaveDTO dto) {
        String phone = normalizePhone(dto.getPhone());
        if (phone != null && coachRepository.existsByPhone(phone)) {
            throw new BizException(409, "手机号已存在");
        }
        Coach coach = new Coach();
        applyFields(coach, dto);
        coach.setPhone(phone);
        if (coach.getStatus() == null || coach.getStatus().isBlank()) {
            coach.setStatus("ACTIVE");
        }
        return CoachVO.from(coachRepository.save(coach));
    }

    @Transactional
    public CoachVO update(Long id, CoachSaveDTO dto) {
        Coach coach = getEntity(id);
        String phone = normalizePhone(dto.getPhone());
        if (phone != null && !Objects.equals(coach.getPhone(), phone) && coachRepository.existsByPhone(phone)) {
            throw new BizException(409, "手机号已存在");
        }
        applyFields(coach, dto);
        coach.setPhone(phone);
        if (coach.getStatus() == null || coach.getStatus().isBlank()) {
            coach.setStatus("ACTIVE");
        }
        return CoachVO.from(coachRepository.save(coach));
    }

    @Transactional
    public void delete(Long id) {
        Coach coach = getEntity(id);
        if (scheduleRepository.existsByCoach_Id(id)) {
            throw new BizException(409, "该教练名下存在排期，请先删除对应排期");
        }
        coachRepository.delete(coach);
    }

    @Transactional(readOnly = true)
    public CoachVO getById(Long id) {
        return CoachVO.from(getEntity(id));
    }

    @Transactional(readOnly = true)
    public PageVO<CoachVO> page(String name, String status, int page, int size) {
        Pageable pageable = PageUtils.of(page, size, "id");
        boolean hasName = name != null && !name.isBlank();
        boolean hasStatus = status != null && !status.isBlank();
        Page<Coach> result;
        if (hasName && hasStatus) {
            result = coachRepository.findByNameContainingAndStatus(name.trim(), status.trim(), pageable);
        } else if (hasName) {
            result = coachRepository.findByNameContaining(name.trim(), pageable);
        } else if (hasStatus) {
            result = coachRepository.findByStatus(status.trim(), pageable);
        } else {
            result = coachRepository.findAll(pageable);
        }
        return PageVO.of(result, CoachVO::from);
    }

    private String normalizePhone(String phone) {
        if (phone == null || phone.isBlank()) {
            return null;
        }
        return phone.trim();
    }

    private Coach getEntity(Long id) {
        return coachRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "教练不存在"));
    }

    private void applyFields(Coach coach, CoachSaveDTO dto) {
        coach.setName(dto.getName().trim());
        coach.setSpecialty(dto.getSpecialty());
        coach.setHourlyFee(dto.getHourlyFee());
        if (dto.getStatus() != null && !dto.getStatus().isBlank()) {
            coach.setStatus(dto.getStatus());
        }
    }
}
