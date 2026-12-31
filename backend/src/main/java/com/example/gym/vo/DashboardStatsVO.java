package com.example.gym.vo;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
public class DashboardStatsVO {

    private long memberCount;
    private long cardCount;
    private long activeCardCount;
    private long coachCount;
    private long courseCount;
    private long scheduleCount;
    private long activeBookingCount;
    private long todayCheckinCount;
    private BigDecimal totalRevenue;
}
