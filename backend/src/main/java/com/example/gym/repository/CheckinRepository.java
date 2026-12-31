package com.example.gym.repository;

import com.example.gym.entity.Checkin;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface CheckinRepository extends JpaRepository<Checkin, Long> {

    boolean existsByMember_Id(Long memberId);

    boolean existsByCard_Id(Long cardId);

    Page<Checkin> findByMember_Id(Long memberId, Pageable pageable);

    Page<Checkin> findByCard_Id(Long cardId, Pageable pageable);

    long countByCheckinTimeGreaterThanEqualAndCheckinTimeLessThan(LocalDateTime start, LocalDateTime end);
}
