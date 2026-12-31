package com.example.gym.repository;

import com.example.gym.entity.MemberCard;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MemberCardRepository extends JpaRepository<MemberCard, Long> {

    boolean existsByCardNo(String cardNo);

    boolean existsByMember_Id(Long memberId);

    boolean existsByPlan_Id(Long planId);

    long countByStatus(String status);

    Page<MemberCard> findByCardNoContaining(String cardNo, Pageable pageable);

    Page<MemberCard> findByStatus(String status, Pageable pageable);

    Page<MemberCard> findByCardNoContainingAndStatus(String cardNo, String status, Pageable pageable);

    Page<MemberCard> findByMember_Id(Long memberId, Pageable pageable);
}
