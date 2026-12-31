package com.example.gym.repository;

import com.example.gym.entity.Coach;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CoachRepository extends JpaRepository<Coach, Long> {

    boolean existsByPhone(String phone);

    boolean existsByPhoneAndIdNot(String phone, Long id);

    Page<Coach> findByNameContaining(String name, Pageable pageable);

    Page<Coach> findByStatus(String status, Pageable pageable);

    Page<Coach> findByNameContainingAndStatus(String name, String status, Pageable pageable);
}
