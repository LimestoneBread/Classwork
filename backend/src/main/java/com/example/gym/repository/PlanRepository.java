package com.example.gym.repository;

import com.example.gym.entity.Plan;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PlanRepository extends JpaRepository<Plan, Long> {

    boolean existsByPlanCode(String planCode);

    boolean existsByPlanCodeAndIdNot(String planCode, Long id);

    Page<Plan> findByNameContaining(String name, Pageable pageable);

    Page<Plan> findByStatus(String status, Pageable pageable);

    Page<Plan> findByNameContainingAndStatus(String name, String status, Pageable pageable);

    Page<Plan> findByPlanCodeContainingAndStatus(String planCode, String status, Pageable pageable);
}
