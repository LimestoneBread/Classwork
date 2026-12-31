package com.example.gym.repository;

import com.example.gym.entity.Booking;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByMember_IdAndSchedule_Id(Long memberId, Long scheduleId);

    boolean existsByMember_Id(Long memberId);

    boolean existsBySchedule_Id(Long scheduleId);

    long countBySchedule_Id(Long scheduleId);

    long countBySchedule_IdAndStatusNot(Long scheduleId, String status);

    long countByStatus(String status);

    Page<Booking> findByStatus(String status, Pageable pageable);

    Page<Booking> findByMember_Id(Long memberId, Pageable pageable);

    Page<Booking> findBySchedule_Id(Long scheduleId, Pageable pageable);
}
