package com.example.gym.repository;

import com.example.gym.entity.Schedule;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ScheduleRepository extends JpaRepository<Schedule, Long> {

    boolean existsByCourse_Id(Long courseId);

    boolean existsByCoach_Id(Long coachId);

    Page<Schedule> findByCourse_Id(Long courseId, Pageable pageable);

    Page<Schedule> findByCoach_Id(Long coachId, Pageable pageable);
}
