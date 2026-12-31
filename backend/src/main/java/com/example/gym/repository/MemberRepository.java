package com.example.gym.repository;

import com.example.gym.entity.Member;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {

    boolean existsByPhone(String phone);

    Optional<Member> findByPhone(String phone);

    Page<Member> findByNameContaining(String name, Pageable pageable);
}
