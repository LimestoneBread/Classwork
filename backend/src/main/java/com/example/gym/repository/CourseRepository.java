package com.example.gym.repository;

import com.example.gym.entity.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {

    boolean existsByCourseCode(String courseCode);

    boolean existsByCourseCodeAndIdNot(String courseCode, Long id);

    Page<Course> findByNameContaining(String name, Pageable pageable);

    Page<Course> findByType(String type, Pageable pageable);

    Page<Course> findByNameContainingAndType(String name, String type, Pageable pageable);
}
