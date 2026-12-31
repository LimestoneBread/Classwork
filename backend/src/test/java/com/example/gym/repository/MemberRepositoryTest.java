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
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DataJpaTest
@ActiveProfiles("test")
class MemberRepositoryTest {

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private CoachRepository coachRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private MemberCourseRepository memberCourseRepository;

    @Test
    void saveAndFindMember() {
        Member saved = memberRepository.saveAndFlush(newMember("张三", "13900000001"));

        Member found = memberRepository.findById(saved.getId()).orElseThrow();
        assertEquals("张三", found.getName());
        assertEquals("13900000001", found.getPhone());
        assertEquals("男", found.getGender());
        assertEquals(25, found.getAge());
        assertEquals(LocalDate.of(2026, 1, 10), found.getJoinDate());

        Optional<Member> byPhone = memberRepository.findByPhone("13900000001");
        assertTrue(byPhone.isPresent());
        assertEquals(saved.getId(), byPhone.get().getId());
        assertTrue(memberRepository.existsByPhone("13900000001"));
        assertFalse(memberRepository.existsByPhone("13999999999"));
    }

    @Test
    void pageQueryMemberByName() {
        memberRepository.saveAll(List.of(
                newMember("张三", "13900000001"),
                newMember("张三丰", "13900000002"),
                newMember("李四", "13900000003")));
        memberRepository.flush();

        Page<Member> page = memberRepository.findByNameContaining(
                "张", PageRequest.of(0, 10, Sort.by("id").descending()));

        assertEquals(2, page.getTotalElements());
        assertEquals(0, page.getNumber());
        assertEquals(10, page.getSize());
        assertEquals("张三丰", page.getContent().get(0).getName());
        assertEquals("张三", page.getContent().get(1).getName());
    }

    @Test
    void manyToManyEnrollmentFromMemberSide() {
        Member m1 = memberRepository.saveAndFlush(newMember("张三", "13900000001"));
        Member m2 = memberRepository.saveAndFlush(newMember("李四", "13900000002"));
        Coach coach = coachRepository.saveAndFlush(newCoach());
        Course strength = courseRepository.saveAndFlush(newCourse("力量入门", coach, LocalDateTime.of(2026, 12, 30, 10, 0)));
        Course yoga = courseRepository.saveAndFlush(newCourse("晨间瑜伽", coach, LocalDateTime.of(2026, 12, 30, 8, 0)));

        memberCourseRepository.saveAndFlush(newEnrollment(m1, strength));
        memberCourseRepository.saveAndFlush(newEnrollment(m1, yoga));
        memberCourseRepository.saveAndFlush(newEnrollment(m2, strength));

        assertTrue(memberCourseRepository.existsByMember_IdAndCourse_Id(m1.getId(), strength.getId()));
        assertEquals(2, memberCourseRepository.countByCourse_Id(strength.getId()));

        List<Course> m1Courses = memberCourseRepository
                .findAllByMember_IdOrderByCourse_StartTimeAsc(m1.getId())
                .stream()
                .map(MemberCourse::getCourse)
                .toList();
        assertEquals(2, m1Courses.size());
        assertEquals("晨间瑜伽", m1Courses.get(0).getName());
        assertEquals("力量入门", m1Courses.get(1).getName());

        MemberCourse enrollment = memberCourseRepository
                .findByMember_IdAndCourse_Id(m1.getId(), strength.getId())
                .orElseThrow();
        assertNotNull(enrollment.getEnrollTime());

        memberCourseRepository.delete(enrollment);
        memberCourseRepository.flush();
        assertFalse(memberCourseRepository.existsByMember_IdAndCourse_Id(m1.getId(), strength.getId()));
        assertEquals(1, memberCourseRepository.countByCourse_Id(strength.getId()));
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

    private Coach newCoach() {
        Coach coach = new Coach();
        coach.setName("李教练");
        coach.setPhone("13800000001");
        coach.setSpecialty("力量训练");
        return coach;
    }

    private Course newCourse(String name, Coach coach, LocalDateTime startTime) {
        Course course = new Course();
        course.setName(name);
        course.setCoach(coach);
        course.setStartTime(startTime);
        course.setDuration(60);
        course.setCapacity(3);
        return course;
    }

    private MemberCourse newEnrollment(Member member, Course course) {
        MemberCourse enrollment = new MemberCourse();
        enrollment.setMember(member);
        enrollment.setCourse(course);
        return enrollment;
    }
}
