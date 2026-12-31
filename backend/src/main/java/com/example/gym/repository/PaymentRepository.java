package com.example.gym.repository;

import com.example.gym.entity.Payment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    boolean existsByMember_Id(Long memberId);

    boolean existsByCard_Id(Long cardId);

    Page<Payment> findByMember_Id(Long memberId, Pageable pageable);

    Page<Payment> findByCard_Id(Long cardId, Pageable pageable);

    @Query("select coalesce(sum(p.amount), 0) from Payment p")
    BigDecimal sumAmount();
}
