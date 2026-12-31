package com.example.gym.repository;

import com.example.gym.entity.Coach;
import com.example.gym.entity.Course;
import com.example.gym.entity.Member;
import com.example.gym.entity.MemberCourse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDate;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DataJpaTest
@ActiveProfiles("test")
class CourseRepositoryTest {

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private CoachRepository coachRepository;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private MemberCourseRepository memberCourseRepository;

    @Test
    void saveAndFindCourseWithCoach() {
        Coach coach = coachRepository.saveAndFlush(newCoach("李教练", "13800000001"));
        Course saved = courseRepository.saveAndFlush(newCourse("力量入门", coach, LocalDateTime.of(2026, 12, 30, 10, 0)));

        Course found = courseRepository.findById(saved.getId()).orElseThrow();
        assertEquals("力量入门", found.getName());
        assertEquals(60, found.getDuration());
        assertEquals(20, found.getCapacity());
        assertEquals(LocalDateTime.of(2026, 12, 30, 10, 0), found.getStartTime());
        assertEquals(coach.getId(), found.getCoach().getId());
        assertEquals("李教练", found.getCoach().getName());
    }

    @Test
    void pageQueryCourseByCoachAndName() {
        Coach c1 = coachRepository.saveAndFlush(newCoach("李教练", "13800000001"));
        Coach c2 = coachRepository.saveAndFlush(newCoach("王教练", "13800000002"));
        courseRepository.saveAll(java.util.List.of(
                newCourse("力量入门", c1, LocalDateTime.of(2026, 12, 30, 10, 0)),
                newCourse("力量进阶", c1, LocalDateTime.of(2026, 12, 31, 10, 0)),
                newCourse("晨间瑜伽", c2, LocalDateTime.of(2026, 12, 30, 8, 0))));
        courseRepository.flush();

        Page<Course> byCoach = courseRepository.findByCoach_Id(
                c1.getId(), PageRequest.of(0, 10, Sort.by("id").descending()));
        assertEquals(2, byCoach.getTotalElements());
        assertEquals("力量进阶", byCoach.getContent().get(0).getName());

        Page<Course> byName = courseRepository.findByNameContaining(
                "瑜伽", PageRequest.of(0, 10));
        assertEquals(1, byName.getTotalElements());
        assertEquals("王教练", byName.getContent().get(0).getCoach().getName());

        assertTrue(courseRepository.existsByCoach_Id(c1.getId()));
        assertFalse(courseRepository.existsByCoach_Id(999999L));
    }

    @Test
    void manyToManyEnrollmentFromCourseSide() {
        Coach coach = coachRepository.saveAndFlush(newCoach("李教练", "13800000001"));
        Course c1 = courseRepository.saveAndFlush(newCourse("力量入门", coach, LocalDateTime.of(2026, 12, 30, 10, 0)));
        Course c2 = courseRepository.saveAndFlush(newCourse("晨间瑜伽", coach, LocalDateTime.of(2026, 12, 30, 8, 0)));

        Member m1 = memberRepository.saveAndFlush(newMember("张三", "13900000001"));
        Member m2 = memberRepository.saveAndFlush(newMember("李四", "13900000002"));
        Member m3 = memberRepository.saveAndFlush(newMember("王五", "13900000003"));

        memberCourseRepository.saveAndFlush(newEnrollment(m1, c1));
        memberCourseRepository.saveAndFlush(newEnrollment(m2, c1));
        memberCourseRepository.saveAndFlush(newEnrollment(m3, c1));
        memberCourseRepository.saveAndFlush(newEnrollment(m1, c2));

        Page<MemberCourse> enrolled = memberCourseRepository.findByCourse_Id(c1.getId(), PageRequest.of(0, 10));
        assertEquals(3, enrolled.getTotalElements());
        assertEquals(3, memberCourseRepository.countByCourse_Id(c1.getId()));
        assertEquals(2, memberCourseRepository.findAllByMember_IdOrderByCourse_StartTimeAsc(m1.getId()).size());

        memberCourseRepository.deleteByCourse_Id(c1.getId());
        memberCourseRepository.flush();
        assertEquals(0, memberCourseRepository.countByCourse_Id(c1.getId()));
        assertTrue(courseRepository.findById(c1.getId()).isPresent());
        assertEquals(1, memberCourseRepository.countByCourse_Id(c2.getId()));
    }

    private Coach newCoach(String name, String phone) {
        Coach coach = new Coach();
        coach.setName(name);
        coach.setPhone(phone);
        coach.setSpecialty("力量训练");
        return coach;
    }

    private Course newCourse(String name, Coach coach, LocalDateTime startTime) {
        Course course = new Course();
        course.setName(name);
        course.setCoach(coach);
        course.setStartTime(startTime);
        course.setDuration(60);
        course.setCapacity(20);
        return course;
    }

    private Member newMember(String name, String phone) {
        Member member = new Member();
        member.setName(name);
        member.setPhone(phone);
        member.setGender("男");
        member.setAge(25);
        member.setJoinDate(LocalDate.of(2026, 1, 10));
        return member;
    }

    private MemberCourse newEnrollment(Member member, Course course) {
        MemberCourse enrollment = new MemberCourse();
        enrollment.setMember(member);
        enrollment.setCourse(course);
        return enrollment;
    }
}
