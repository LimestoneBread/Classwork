package com.example.gym.service;

import com.example.gym.common.BizException;
import com.example.gym.common.PageUtils;
import com.example.gym.common.PageVO;
import com.example.gym.dto.PlanSaveDTO;
import com.example.gym.entity.Plan;
import com.example.gym.repository.MemberCardRepository;
import com.example.gym.repository.PlanRepository;
import com.example.gym.vo.PlanVO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PlanService {

    private final PlanRepository planRepository;
    private final MemberCardRepository memberCardRepository;

    @Transactional
    public PlanVO create(PlanSaveDTO dto) {
        String code = dto.getPlanCode().trim();
        if (planRepository.existsByPlanCode(code)) {
            throw new BizException(409, "套餐编码已存在");
        }
        Plan plan = new Plan();
        applyFields(plan, dto);
        plan.setPlanCode(code);
        if (plan.getStatus() == null || plan.getStatus().isBlank()) {
            plan.setStatus("ACTIVE");
        }
        return PlanVO.from(planRepository.save(plan));
    }

    @Transactional
    public PlanVO update(Long id, PlanSaveDTO dto) {
        Plan plan = getEntity(id);
        String code = dto.getPlanCode().trim();
        if (planRepository.existsByPlanCodeAndIdNot(code, id)) {
            throw new BizException(409, "套餐编码已存在");
        }
        applyFields(plan, dto);
        plan.setPlanCode(code);
        if (plan.getStatus() == null || plan.getStatus().isBlank()) {
            plan.setStatus("ACTIVE");
        }
        return PlanVO.from(planRepository.save(plan));
    }

    @Transactional
    public void delete(Long id) {
        Plan plan = getEntity(id);
        if (memberCardRepository.existsByPlan_Id(id)) {
            throw new BizException(409, "该套餐已被会员卡使用，无法删除");
        }
        planRepository.delete(plan);
    }

    @Transactional(readOnly = true)
    public PlanVO getById(Long id) {
        return PlanVO.from(getEntity(id));
    }

    @Transactional(readOnly = true)
    public PageVO<PlanVO> page(String name, String status, int page, int size) {
        Pageable pageable = PageUtils.of(page, size, "id");
        boolean hasName = name != null && !name.isBlank();
        boolean hasStatus = status != null && !status.isBlank();
        Page<Plan> result;
        if (hasName && hasStatus) {
            result = planRepository.findByNameContainingAndStatus(name.trim(), status.trim(), pageable);
        } else if (hasName) {
            result = planRepository.findByNameContaining(name.trim(), pageable);
        } else if (hasStatus) {
            result = planRepository.findByStatus(status.trim(), pageable);
        } else {
            result = planRepository.findAll(pageable);
        }
        return PageVO.of(result, PlanVO::from);
    }

    private Plan getEntity(Long id) {
        return planRepository.findById(id)
                .orElseThrow(() -> new BizException(404, "套餐不存在"));
    }

    private void applyFields(Plan plan, PlanSaveDTO dto) {
        plan.setName(dto.getName().trim());
        plan.setPrice(dto.getPrice());
        plan.setValidDays(dto.getValidDays());
        if (dto.getStatus() != null && !dto.getStatus().isBlank()) {
            plan.setStatus(dto.getStatus());
        }
    }
}
