package com.example.gym.repository;

import com.example.gym.entity.Member;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {

    boolean existsByPhone(String phone);

    boolean existsByPhoneAndIdNot(String phone, Long id);

    Page<Member> findByNameContaining(String name, Pageable pageable);

    Page<Member> findByStatus(String status, Pageable pageable);

    Page<Member> findByNameContainingAndStatus(String name, String status, Pageable pageable);

    Page<Member> findByPhoneContainingAndStatus(String phone, String status, Pageable pageable);

    Page<Member> findByPhoneContaining(String phone, Pageable pageable);
}
