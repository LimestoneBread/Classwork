package com.example.gym.repository;

import com.example.gym.entity.MemberCourse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MemberCourseRepository extends JpaRepository<MemberCourse, Long> {

    boolean existsByMember_IdAndCourse_Id(Long memberId, Long courseId);

    Optional<MemberCourse> findByMember_IdAndCourse_Id(Long memberId, Long courseId);

    Page<MemberCourse> findByMember_Id(Long memberId, Pageable pageable);

    Page<MemberCourse> findByCourse_Id(Long courseId, Pageable pageable);

    long countByCourse_Id(Long courseId);

    List<MemberCourse> findAllByMember_IdOrderByCourse_StartTimeAsc(Long memberId);

    void deleteByMember_Id(Long memberId);

    void deleteByCourse_Id(Long courseId);
}
