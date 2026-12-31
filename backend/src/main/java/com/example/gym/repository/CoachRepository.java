package com.example.gym.repository;

import com.example.gym.entity.Coach;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CoachRepository extends JpaRepository<Coach, Long> {

    Page<Coach> findByNameContaining(String name, Pageable pageable);

    Page<Coach> findBySpecialtyContaining(String specialty, Pageable pageable);

    boolean existsByPhone(String phone);
}
