package com.example.gym.vo;

import com.example.gym.entity.Coach;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
public class CoachVO {

    private Long id;
    private String name;
    private String phone;
    private String specialty;
    private BigDecimal hourlyFee;
    private String status;

    public static CoachVO from(Coach coach) {
        CoachVO vo = new CoachVO();
        vo.setId(coach.getId());
        vo.setName(coach.getName());
        vo.setPhone(coach.getPhone());
        vo.setSpecialty(coach.getSpecialty());
        vo.setHourlyFee(coach.getHourlyFee());
        vo.setStatus(coach.getStatus());
        return vo;
    }
}
