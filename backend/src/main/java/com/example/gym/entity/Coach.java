package com.example.gym.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * 教练。教练号使用主键 id。
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "coach")
public class Coach {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false, length = 50)
    private String name;

    @Column(name = "phone", unique = true, length = 20)
    private String phone;

    @Column(name = "specialty", length = 100)
    private String specialty;

    @Column(name = "hourly_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal hourlyFee;

    @Column(name = "status", nullable = false, length = 20)
    private String status;
}
