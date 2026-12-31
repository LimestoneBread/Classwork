package com.example.gym.vo;

import com.example.gym.entity.Plan;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
public class PlanVO {

    private Long id;
    private String planCode;
    private String name;
    private BigDecimal price;
    private Integer validDays;
    private String status;

    public static PlanVO from(Plan plan) {
        PlanVO vo = new PlanVO();
        vo.setId(plan.getId());
        vo.setPlanCode(plan.getPlanCode());
        vo.setName(plan.getName());
        vo.setPrice(plan.getPrice());
        vo.setValidDays(plan.getValidDays());
        vo.setStatus(plan.getStatus());
        return vo;
    }
}
